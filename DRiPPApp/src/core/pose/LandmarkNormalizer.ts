/**
 * LandmarkNormalizer — converts MediaPipe normalized [0,1] coords to NDC [-1,1].
 */

import {RENDER_CONFIG} from '../../utils/constants';
import type {PoseLandmark, NormalizedLandmark} from '../../types/pose';

/**
 * Convert raw MediaPipe landmarks (0-1 range) into
 * normalized device coordinates suitable for Three.js.
 */
export function normalizeLandmarks(
  landmarks: PoseLandmark[],
  frameWidth: number,
  frameHeight: number,
): NormalizedLandmark[] {
  // Aspect ratio correction
  const aspect = frameWidth / frameHeight;

  return landmarks.map(lm => ({
    // Map [0, 1] → [-1, 1] NDC space
    x: (lm.x * 2 - 1) * aspect,
    y: -(lm.y * 2 - 1), // Flip Y (screen Y is top-down, 3D Y is bottom-up)
    z: lm.z * RENDER_CONFIG.depthScale,
    visibility: lm.visibility,
  }));
}

/**
 * Extract only the landmarks relevant for upper-body garment alignment.
 */
export function extractUpperBodyLandmarks(
  landmarks: NormalizedLandmark[],
): {
  leftShoulder: NormalizedLandmark;
  rightShoulder: NormalizedLandmark;
  leftElbow: NormalizedLandmark;
  rightElbow: NormalizedLandmark;
  leftHip: NormalizedLandmark;
  rightHip: NormalizedLandmark;
} | null {
  // MediaPipe indices
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftElbow = landmarks[13];
  const rightElbow = landmarks[14];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];

  // Require minimum visibility on key landmarks
  const minVis = 0.5;
  if (
    leftShoulder.visibility < minVis ||
    rightShoulder.visibility < minVis ||
    leftHip.visibility < minVis ||
    rightHip.visibility < minVis
  ) {
    return null;
  }

  return {leftShoulder, rightShoulder, leftElbow, rightElbow, leftHip, rightHip};
}
