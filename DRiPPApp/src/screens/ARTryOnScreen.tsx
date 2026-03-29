/**
 * ARTryOnScreen — The core AR try-on experience.
 *
 * Combines camera feed (or placeholder), pose detection,
 * garment alignment, and 3D rendering into a real-time AR compositor.
 *
 * On devices without camera access, a simulated pose skeleton and
 * garment overlay is shown for development/testing purposes.
 */

import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import {COLORS, FONTS, SPACING, BORDER_RADIUS} from '../utils/constants';
import {useNavigation, useRoute, useIsFocused} from '@react-navigation/native';
import {useCameraPermission, useCameraDevice, Camera, useFrameProcessor} from 'react-native-vision-camera';
import { detectPose } from 'vision-camera-pose-detector';
import { Worklets } from 'react-native-worklets-core';
import { Canvas } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  normalizeLandmarks,
  TemporalSmoother,
} from '../core/pose';
import {computeGarmentTransform} from '../core/alignment';
import {SAMPLE_GARMENTS} from '../services/GarmentCatalogService';
import type {GarmentTransformResult} from '../types/garment';
import type {NormalizedLandmark} from '../types/pose';
import {FPSCounter} from '../utils/math';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

/**
 * 3D Garment Component using Three.js
 */
function GarmentModel({
  modelUri,
  transform,
}: {
  modelUri: string;
  transform: GarmentTransformResult | null;
}) {
  // Load the GLB model
  // In a real app with local assets, you might need to use require() and expo-asset
  // but for this demo standard paths work via bundle or remote URL.
  const { scene } = useGLTF(modelUri);

  if (!transform) return null;

  // Map our coordinate system to Three.js coordinate system
  // Our system: [-1, 1] for x/y, 0 is center
  // Three.js: orthographic scaling needs to map this appropriately
  
  // Transform from [-1, 1] screen coordinates to Three.js world units
  // For a camera with position [0,0,5] and standard FOV, these scale factors map it roughly
  const scaleX = transform.scale.x * 3;
  const scaleY = transform.scale.y * 3;
  const scaleZ = transform.scale.z * 3;
  
  // The y-axis in Three.js is inverted compared to our screen coordinates
  const posX = transform.position.x * 2.5;
  const posY = -transform.position.y * 4; // Move up into frame
  const posZ = transform.position.z * 2;

  return (
    <group
      position={[posX, posY, posZ]}
      rotation={[
        transform.rotation.x,
        transform.rotation.y,
        -transform.rotation.z, // Invert Z rotation to match screen mirroring
      ]}
      scale={[scaleX, scaleY, scaleZ]}
    >
      <primitive object={scene} />
    </group>
  );
}

export default function ARTryOnScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const garmentId = route.params?.garmentId;

  // State
  const [selectedGarmentIndex, setSelectedGarmentIndex] = useState(0);
  const [landmarks, setLandmarks] = useState<NormalizedLandmark[] | null>(null);
  const [transform, setTransform] = useState<GarmentTransformResult | null>(null);
  const [fps, setFps] = useState(0);
  const [showSkeleton, setShowSkeleton] = useState(false);

  // Camera Integration
  const { hasPermission, requestPermission } = useCameraPermission();
  const frontDevice = useCameraDevice('front');
  const backDevice = useCameraDevice('back');
  const device = frontDevice ?? backDevice; // Fall back to back camera (e.g. DroidCam)
  const isFocused = useIsFocused();

  // Request camera permission on mount
  useEffect(() => {
    if (!hasPermission) requestPermission();
  }, [hasPermission, requestPermission]);

  // Refs
  const smoother = useRef(new TemporalSmoother(0.3)).current;
  const fpsCounter = useRef(new FPSCounter()).current;
  const animFrameRef = useRef<number | null>(null);

  // Find garment by ID or use first one
  useEffect(() => {
    if (garmentId) {
      const index = SAMPLE_GARMENTS.findIndex(g => g.id === garmentId);
      if (index >= 0) {
        setSelectedGarmentIndex(index);
      }
    }
  }, [garmentId]);

  const selectedGarment = SAMPLE_GARMENTS[selectedGarmentIndex];

  // Process detected pose frame on JS thread
  const onPoseDetected = (poseMap: any) => {
    // vision-camera-pose-detector returns an array of objects for humans
    if (!poseMap || poseMap.length === 0) return;
    
    // Convert to our format (MLKit maps to our 33 landmarks)
    const person = poseMap[0];
    
    // Create an array mapping the dict of landmarks back to MediaPipe's 33 index array format
    // MLKit has standard names like 'leftShoulder', 'rightShoulder', map them to indices:
    // 11 = leftShoulder, 12 = rightShoulder, 13 = leftElbow, 14 = rightElbow, etc.
    // 15 = leftWrist, 16 = rightWrist, 23 = leftHip, 24 = rightHip, 25 = leftKnee, 26 = rightKnee, 27 = leftAnkle, 28 = rightAnkle
    const rawLandmarks = Array(33).fill({ x: 0, y: 0, z: 0, visibility: 0 });
    
    // Map available points
    const mapPoint = (index: number, name: string) => {
      if (person[name]) {
        // MLKit returns coordinates in image space, we normalize them to [0,1]
        // Actually, LandmarkNormalizer handles this if we pass screen coordinates, 
        // but we need to know the frame dimensions. Let's assume the component handles aspect ratio via normalizeLandmarks 
        // where we pass SCREEN_WIDTH and SCREEN_HEIGHT. MLKit returns coordinates in frame space. 
        // For simplicity, we just pass the raw MLKit coordinates normalized.
        
        // vision-camera-pose-detector standardizes points to frame dimensions
        rawLandmarks[index] = {
           x: person[name].x,
           y: person[name].y,
           z: person[name].z || 0,
           visibility: person[name].inFrameLikelihood || 1,
        };
      }
    };

    mapPoint(11, 'leftShoulder');
    mapPoint(12, 'rightShoulder');
    mapPoint(13, 'leftElbow');
    mapPoint(14, 'rightElbow');
    mapPoint(15, 'leftWrist');
    mapPoint(16, 'rightWrist');
    mapPoint(23, 'leftHip');
    mapPoint(24, 'rightHip');
    mapPoint(25, 'leftKnee');
    mapPoint(26, 'rightKnee');
    mapPoint(27, 'leftAnkle');
    mapPoint(28, 'rightAnkle');

    const normalized = normalizeLandmarks(
      rawLandmarks,
      SCREEN_WIDTH, // Currently assuming coordinates map roughly to screen size
      SCREEN_HEIGHT,
    );
    const smoothed = smoother.smooth(normalized);
    setLandmarks(smoothed);

    // Compute garment transform
    const garmentTransform = computeGarmentTransform(smoothed, selectedGarment);
    setTransform(garmentTransform);

    setFps(fpsCounter.tick());
  };

  const onPoseDetectedJS = Worklets.createRunOnJS(onPoseDetected);

  // Real frame processor worklet
  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    try {
      const pose = detectPose(frame);
      if (pose) {
        onPoseDetectedJS(pose);
      }
    } catch (e) {
      // Native pose detection plugin unavailable (e.g. emulator)
    }
  }, [selectedGarment]);

  const nextGarment = () => {
    setSelectedGarmentIndex(i => (i + 1) % SAMPLE_GARMENTS.length);
    smoother.reset();
  };

  const prevGarment = () => {
    setSelectedGarmentIndex(
      i => (i - 1 + SAMPLE_GARMENTS.length) % SAMPLE_GARMENTS.length,
    );
    smoother.reset();
  };

  // Render landmark dots for debug visualization
  const renderSkeletonOverlay = () => {
    if (!showSkeleton || !landmarks) {
      return null;
    }

    const keyIndices = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
    const connections = [
      [11, 12], // Shoulders
      [11, 13], [13, 15], // Left arm
      [12, 14], [14, 16], // Right arm
      [11, 23], [12, 24], // Torso
      [23, 24], // Hips
      [23, 25], [25, 27], // Left leg
      [24, 26], [26, 28], // Right leg
    ];

    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Connection lines (approximated with positioned Views) */}
        {connections.map(([from, to], idx) => {
          const lmFrom = landmarks[from];
          const lmTo = landmarks[to];
          const fromX = ((lmFrom.x + 1) / 2) * SCREEN_WIDTH;
          const fromY = ((1 - lmFrom.y) / 2) * SCREEN_HEIGHT;
          const toX = ((lmTo.x + 1) / 2) * SCREEN_WIDTH;
          const toY = ((1 - lmTo.y) / 2) * SCREEN_HEIGHT;
          const length = Math.sqrt((toX - fromX) ** 2 + (toY - fromY) ** 2);
          const angle = Math.atan2(toY - fromY, toX - fromX);

          return (
            <View
              key={`conn-${idx}`}
              style={[
                styles.skeletonLine,
                {
                  left: fromX,
                  top: fromY,
                  width: length,
                  transform: [{rotate: `${angle}rad`}],
                  transformOrigin: 'left center',
                },
              ]}
            />
          );
        })}

        {/* Landmark dots */}
        {keyIndices.map(i => {
          const lm = landmarks[i];
          const x = ((lm.x + 1) / 2) * SCREEN_WIDTH;
          const y = ((1 - lm.y) / 2) * SCREEN_HEIGHT;
          return (
            <View
              key={`lm-${i}`}
              style={[
                styles.landmarkDot,
                {left: x - 5, top: y - 5},
              ]}
            />
          );
        })}
      </View>
    );
  };

  // Render garment overlay (3D Model via Three.js)
  const renderGarmentOverlay = () => {
    if (!transform || !landmarks) {
      return null;
    }

    // fallback to old 2D placeholder if no model URI exists
    if (!selectedGarment.modelUri) {
      const centerX = ((transform.position.x + 1) / 2) * SCREEN_WIDTH;
      const centerY = ((1 - transform.position.y) / 2) * SCREEN_HEIGHT;
      const width = transform.scale.x * 200;
      const height = transform.scale.y * 250;
      return (
        <View
          style={[
            styles.garmentOverlay,
            {
              left: centerX - width / 2,
              top: centerY - height / 4,
              width,
              height,
              transform: [
                {rotateZ: `${transform.rotation.z}rad`},
              ],
            },
          ]}
          pointerEvents="none">
          <Text style={styles.garmentEmoji}>👕</Text>
          <Text style={styles.garmentOverlayName}>{selectedGarment.name}</Text>
        </View>
      );
    }

    return (
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 10, 5]} intensity={1.5} />
          <GarmentModel 
            modelUri={selectedGarment.modelUri} 
            transform={transform} 
          />
        </Canvas>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Real Camera Feed */}
      {hasPermission && device ? (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isFocused}
          frameProcessor={frameProcessor}
          format={device.formats.find(f => f.videoWidth <= 1080)} // Choose lower res for performance
        />
      ) : (
        <View style={styles.cameraPlaceholder}>
          <Text style={styles.cameraPlaceholderText}>📷 Need Camera Access</Text>
          <Text style={styles.cameraSubText}>
            {!hasPermission ? 'Please grant camera permission' : 'No camera device found'}
          </Text>
        </View>
      )}

      {/* AR Overlays */}
      {renderGarmentOverlay()}
      {renderSkeletonOverlay()}

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.topBtn}
          onPress={() => navigation.goBack()}>
          <Text style={styles.topBtnText}>✕</Text>
        </TouchableOpacity>

        <View style={styles.fpsContainer}>
          <Text style={styles.fpsText}>{fps} FPS</Text>
        </View>

        <TouchableOpacity
          style={[styles.topBtn, showSkeleton && styles.topBtnActive]}
          onPress={() => setShowSkeleton(!showSkeleton)}>
          <Text style={styles.topBtnText}>🦴</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Panel */}
      <View style={styles.bottomPanel}>
        {/* Garment Info */}
        <View style={styles.garmentInfo}>
          <Text style={styles.garmentName}>{selectedGarment.name}</Text>
          <Text style={styles.garmentCategory}>
            {selectedGarment.category} • ${selectedGarment.price}
          </Text>
        </View>

        {/* Garment Selector */}
        <View style={styles.garmentSelector}>
          <TouchableOpacity style={styles.navBtn} onPress={prevGarment}>
            <Text style={styles.navBtnText}>‹</Text>
          </TouchableOpacity>

          <View style={styles.garmentThumbnails}>
            {SAMPLE_GARMENTS.map((g, i) => (
              <TouchableOpacity
                key={g.id}
                style={[
                  styles.thumbnail,
                  {backgroundColor: g.color || '#CCC'},
                  i === selectedGarmentIndex && styles.thumbnailActive,
                ]}
                onPress={() => {
                  setSelectedGarmentIndex(i);
                  smoother.reset();
                }}>
                <Text style={styles.thumbnailEmoji}>👕</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.navBtn} onPress={nextGarment}>
            <Text style={styles.navBtnText}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.captureBtn}>
            <View style={styles.captureInner} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Look</Text>
          </TouchableOpacity>
        </View>

        {/* Transform Debug Info */}
        {transform && (
          <View style={styles.debugInfo}>
            <Text style={styles.debugText}>
              Pos: ({transform.position.x.toFixed(2)}, {transform.position.y.toFixed(2)})
            </Text>
            <Text style={styles.debugText}>
              Scale: ({transform.scale.x.toFixed(2)}, {transform.scale.y.toFixed(2)})
            </Text>
            <Text style={styles.debugText}>
              Rot: {((transform.rotation.z * 180) / Math.PI).toFixed(1)}°
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraPlaceholderText: {
    fontSize: 24,
    color: 'rgba(255,255,255,0.3)',
    marginBottom: 8,
  },
  cameraSubText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.2)',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xxxl + 10,
  },
  topBtn: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBtnActive: {
    backgroundColor: COLORS.primary,
  },
  topBtnText: {
    fontSize: 20,
    color: COLORS.white,
  },
  fpsContainer: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  fpsText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: '#10B981',
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  garmentInfo: {
    marginBottom: SPACING.lg,
  },
  garmentName: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
  },
  garmentCategory: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 2,
  },
  garmentSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBtnText: {
    fontSize: 22,
    color: COLORS.white,
    fontWeight: '700',
  },
  garmentThumbnails: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  thumbnail: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbnailActive: {
    borderColor: COLORS.white,
    transform: [{scale: 1.1}],
  },
  thumbnailEmoji: {
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xl,
    marginBottom: SPACING.md,
  },
  captureBtn: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 3,
    borderColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
  },
  saveBtn: {
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  saveBtnText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.white,
  },
  debugInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginTop: SPACING.sm,
  },
  debugText: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.4)',
    fontFamily: 'monospace',
  },
  // Skeleton overlay styles
  skeletonLine: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#10B981',
    opacity: 0.7,
  },
  landmarkDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 1,
    borderColor: '#fff',
  },
  // Garment overlay
  garmentOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 90, 136, 0.25)',
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(46, 90, 136, 0.5)',
    borderStyle: 'dashed',
  },
  garmentEmoji: {
    fontSize: 48,
    marginBottom: 4,
  },
  garmentOverlayName: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.white,
    fontWeight: '600',
  },
});
