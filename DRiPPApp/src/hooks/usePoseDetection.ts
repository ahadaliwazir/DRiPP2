/**
 * usePoseDetection — Custom hook for pose detection lifecycle.
 *
 * In development, uses mock pose data. In production, this would
 * integrate with Vision Camera frame processors + MediaPipe.
 */

import {useState, useEffect, useRef, useCallback} from 'react';
import {generateMockPose, normalizeLandmarks, TemporalSmoother} from '../core/pose';
import type {NormalizedLandmark} from '../types/pose';

interface UsePoseDetectionOptions {
  enabled?: boolean;
  smoothingAlpha?: number;
  frameWidth?: number;
  frameHeight?: number;
}

export function usePoseDetection(options: UsePoseDetectionOptions = {}) {
  const {
    enabled = true,
    smoothingAlpha = 0.3,
    frameWidth = 1080,
    frameHeight = 1920,
  } = options;

  const [landmarks, setLandmarks] = useState<NormalizedLandmark[] | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const smoother = useRef(new TemporalSmoother(smoothingAlpha)).current;
  const animFrameRef = useRef<number | null>(null);

  const detect = useCallback(() => {
    if (!enabled) return;

    const mockPose = generateMockPose();
    const normalized = normalizeLandmarks(
      mockPose.landmarks,
      frameWidth,
      frameHeight,
    );
    const smoothed = smoother.smooth(normalized);
    setLandmarks(smoothed);

    animFrameRef.current = requestAnimationFrame(detect);
  }, [enabled, frameWidth, frameHeight, smoother]);

  useEffect(() => {
    if (enabled) {
      setIsDetecting(true);
      animFrameRef.current = requestAnimationFrame(detect);
    }

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      setIsDetecting(false);
    };
  }, [detect, enabled]);

  const reset = useCallback(() => {
    smoother.reset();
    setLandmarks(null);
  }, [smoother]);

  return {landmarks, isDetecting, reset};
}
