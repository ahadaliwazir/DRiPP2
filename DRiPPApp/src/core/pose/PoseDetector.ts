/**
 * PoseDetector — MediaPipe Pose integration for DRiPP.
 *
 * Provides a mock / placeholder implementation since MediaPipe native
 * integration requires device-specific setup. The real frame processor
 * plugin would replace the mock with actual MediaPipe inference.
 */

import type {PoseLandmark, PoseResult} from '../../types/pose';

/**
 * Generate mock pose landmarks for development/testing.
 * In production, this would be replaced by a Vision Camera Frame Processor
 * plugin that runs MediaPipe Pose natively.
 */
export function generateMockPose(): PoseResult {
  const time = Date.now() / 1000;

  // Simulated standing person with slight movement
  const baseLandmarks: PoseLandmark[] = Array(33)
    .fill(null)
    .map((_, i) => ({
      x: 0.5 + Math.sin(time + i * 0.1) * 0.02,
      y: 0.3 + (i / 33) * 0.5 + Math.cos(time + i * 0.15) * 0.01,
      z: Math.sin(time * 0.5 + i * 0.2) * 0.05,
      visibility: 0.9,
    }));

  // Override key landmarks with more realistic positions
  // Shoulders
  baseLandmarks[11] = {
    x: 0.4 + Math.sin(time) * 0.01,
    y: 0.35,
    z: 0,
    visibility: 0.95,
  };
  baseLandmarks[12] = {
    x: 0.6 + Math.sin(time) * 0.01,
    y: 0.35,
    z: 0,
    visibility: 0.95,
  };

  // Elbows
  baseLandmarks[13] = {
    x: 0.35 + Math.sin(time * 1.5) * 0.02,
    y: 0.5 + Math.cos(time * 1.5) * 0.02,
    z: -0.02,
    visibility: 0.9,
  };
  baseLandmarks[14] = {
    x: 0.65 + Math.sin(time * 1.5) * 0.02,
    y: 0.5 + Math.cos(time * 1.5) * 0.02,
    z: -0.02,
    visibility: 0.9,
  };

  // Wrists
  baseLandmarks[15] = {
    x: 0.33,
    y: 0.6,
    z: -0.03,
    visibility: 0.85,
  };
  baseLandmarks[16] = {
    x: 0.67,
    y: 0.6,
    z: -0.03,
    visibility: 0.85,
  };

  // Hips
  baseLandmarks[23] = {
    x: 0.43 + Math.sin(time * 0.5) * 0.005,
    y: 0.6,
    z: 0,
    visibility: 0.9,
  };
  baseLandmarks[24] = {
    x: 0.57 + Math.sin(time * 0.5) * 0.005,
    y: 0.6,
    z: 0,
    visibility: 0.9,
  };

  // Knees
  baseLandmarks[25] = {x: 0.44, y: 0.75, z: 0, visibility: 0.85};
  baseLandmarks[26] = {x: 0.56, y: 0.75, z: 0, visibility: 0.85};

  // Ankles
  baseLandmarks[27] = {x: 0.44, y: 0.9, z: 0, visibility: 0.8};
  baseLandmarks[28] = {x: 0.56, y: 0.9, z: 0, visibility: 0.8};

  return {
    landmarks: baseLandmarks,
    timestamp: Date.now(),
  };
}

/**
 * Check if a pose result has sufficient quality for garment alignment.
 */
export function isPoseValid(result: PoseResult): boolean {
  const keyIndices = [11, 12, 23, 24]; // Shoulders + hips minimum
  return keyIndices.every(i => result.landmarks[i]?.visibility > 0.5);
}
