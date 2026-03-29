/**
 * TemporalSmoother — Exponential Moving Average filter for pose landmarks.
 *
 * Reduces jitter in landmark positions across frames while maintaining
 * responsiveness to fast movements.
 */

import type {NormalizedLandmark} from '../../types/pose';

export class TemporalSmoother {
  private alpha: number;
  private previous: NormalizedLandmark[] | null = null;

  /**
   * @param alpha Smoothing factor (0-1). Lower = smoother but more lag.
   *              Recommended: 0.3 for good balance.
   */
  constructor(alpha: number = 0.3) {
    this.alpha = alpha;
  }

  /**
   * Apply EMA smoothing to the current frame's landmarks.
   */
  smooth(current: NormalizedLandmark[]): NormalizedLandmark[] {
    if (!this.previous) {
      this.previous = current;
      return current;
    }

    const smoothed = current.map((lm, i) => {
      const prev = this.previous![i];
      return {
        x: this.ema(prev.x, lm.x),
        y: this.ema(prev.y, lm.y),
        z: this.ema(prev.z, lm.z),
        visibility: lm.visibility, // Don't smooth visibility
      };
    });

    this.previous = smoothed;
    return smoothed;
  }

  /**
   * Reset the smoother (e.g., when switching garments or on pose loss).
   */
  reset(): void {
    this.previous = null;
  }

  /**
   * Update smoothing factor at runtime.
   */
  setAlpha(alpha: number): void {
    this.alpha = Math.max(0, Math.min(1, alpha));
  }

  private ema(prev: number, curr: number): number {
    return this.alpha * curr + (1 - this.alpha) * prev;
  }
}
