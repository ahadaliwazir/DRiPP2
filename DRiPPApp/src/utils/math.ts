/**
 * Vector and math utilities for DRiPP pose/garment calculations.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export function distance2D(a: Vec3, b: Vec3): number {
  return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
}

export function distance3D(a: Vec3, b: Vec3): number {
  return Math.sqrt(
    Math.pow(b.x - a.x, 2) +
      Math.pow(b.y - a.y, 2) +
      Math.pow(b.z - a.z, 2),
  );
}

export function midpoint(a: Vec3, b: Vec3): Vec3 {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: (a.z + b.z) / 2,
  };
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function angleBetween2D(a: Vec3, b: Vec3): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/**
 * Dead-simple FPS counter.
 */
export class FPSCounter {
  private frames: number[] = [];
  private maxSamples = 60;

  tick(): number {
    const now = Date.now();
    this.frames.push(now);
    if (this.frames.length > this.maxSamples) {
      this.frames.shift();
    }
    if (this.frames.length < 2) {
      return 0;
    }
    const elapsed = now - this.frames[0];
    return Math.round((this.frames.length / elapsed) * 1000);
  }
}
