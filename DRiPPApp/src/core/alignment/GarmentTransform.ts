/**
 * GarmentTransform — Core garment alignment algorithm.
 *
 * Computes position, rotation, and scale for a 3D garment model
 * based on detected body landmarks.
 */

import type {NormalizedLandmark} from '../../types/pose';
import type {GarmentMetadata, GarmentTransformResult} from '../../types/garment';
import {midpoint, distance2D, angleBetween2D} from '../../utils/math';

/**
 * Compute the full 3D transform for a garment based on pose landmarks.
 */
export function computeGarmentTransform(
  landmarks: NormalizedLandmark[],
  garment: GarmentMetadata,
): GarmentTransformResult {
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];

  // ——— POSITION ———
  // Anchor to midpoint between shoulders
  const shoulderMid = midpoint(leftShoulder, rightShoulder);
  const position = {
    x: shoulderMid.x,
    y: shoulderMid.y + garment.verticalOffset,
    z: shoulderMid.z,
  };

  // ——— SCALE ———
  // Scale based on detected body proportions vs reference model dimensions
  const shoulderWidth = distance2D(leftShoulder, rightShoulder);
  const hipMid = midpoint(leftHip, rightHip);
  const torsoLength = distance2D(shoulderMid, hipMid);

  const scaleX = shoulderWidth / garment.referenceShoulderWidth;
  const scaleY = torsoLength / garment.referenceTorsoLength;
  const scaleZ = (scaleX + scaleY) / 2; // Average for depth

  const scale = {x: scaleX, y: scaleY, z: scaleZ};

  // ——— ROTATION ———
  // Body yaw from shoulder line (rotation around Z axis for tilt)
  const shoulderAngle = angleBetween2D(leftShoulder, rightShoulder);

  // Body pitch from shoulder-to-hip depth delta
  const depthDelta = shoulderMid.z - hipMid.z;

  // Body yaw from shoulder depth difference
  const shoulderDepthDiff = rightShoulder.z - leftShoulder.z;

  const rotation = {
    x: depthDelta * garment.pitchSensitivity,
    y: shoulderDepthDiff * garment.yawSensitivity,
    z: shoulderAngle,
  };

  return {position, rotation, scale};
}

/**
 * Derive body proportions from landmarks for size estimation.
 */
export function computeBodyProportions(landmarks: NormalizedLandmark[]): {
  shoulderWidth: number;
  torsoLength: number;
  armLength: number;
} {
  const leftShoulder = landmarks[11];
  const rightShoulder = landmarks[12];
  const leftElbow = landmarks[13];
  const leftWrist = landmarks[15];
  const leftHip = landmarks[23];
  const rightHip = landmarks[24];

  const shoulderMid = midpoint(leftShoulder, rightShoulder);
  const hipMid = midpoint(leftHip, rightHip);

  return {
    shoulderWidth: distance2D(leftShoulder, rightShoulder),
    torsoLength: distance2D(shoulderMid, hipMid),
    armLength: distance2D(leftShoulder, leftElbow) + distance2D(leftElbow, leftWrist),
  };
}
