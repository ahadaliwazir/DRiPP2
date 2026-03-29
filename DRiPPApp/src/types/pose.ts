/**
 * Pose detection types and interfaces for DRiPP.
 * Based on MediaPipe Pose landmark model (33 landmarks).
 */

export interface PoseLandmark {
  x: number; // Normalized [0, 1] from left of frame
  y: number; // Normalized [0, 1] from top of frame
  z: number; // Depth (smaller = closer to camera)
  visibility: number; // Confidence [0, 1]
}

export interface NormalizedLandmark {
  x: number; // NDC [-1, 1]
  y: number; // NDC [-1, 1]
  z: number; // Scaled depth
  visibility: number;
}

export interface PoseResult {
  landmarks: PoseLandmark[];
  timestamp: number;
}

/**
 * MediaPipe Pose landmark indices for body keypoints used in garment alignment.
 */
export enum LandmarkIndex {
  NOSE = 0,
  LEFT_SHOULDER = 11,
  RIGHT_SHOULDER = 12,
  LEFT_ELBOW = 13,
  RIGHT_ELBOW = 14,
  LEFT_WRIST = 15,
  RIGHT_WRIST = 16,
  LEFT_HIP = 23,
  RIGHT_HIP = 24,
  LEFT_KNEE = 25,
  RIGHT_KNEE = 26,
  LEFT_ANKLE = 27,
  RIGHT_ANKLE = 28,
}

/**
 * Subset of landmarks required for upper-body garment alignment.
 */
export interface UpperBodyLandmarks {
  leftShoulder: NormalizedLandmark;
  rightShoulder: NormalizedLandmark;
  leftElbow: NormalizedLandmark;
  rightElbow: NormalizedLandmark;
  leftHip: NormalizedLandmark;
  rightHip: NormalizedLandmark;
}

export type PoseDetectionStatus = 'idle' | 'initializing' | 'detecting' | 'error';
