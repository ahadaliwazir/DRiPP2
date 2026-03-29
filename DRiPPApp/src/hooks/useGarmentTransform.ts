/**
 * useGarmentTransform — Custom hook for computing garment transforms.
 *
 * Takes pose landmarks and a garment's metadata, returns the
 * computed position/rotation/scale for the 3D garment model.
 */

import {useState, useEffect} from 'react';
import {computeGarmentTransform} from '../core/alignment';
import type {NormalizedLandmark} from '../types/pose';
import type {GarmentMetadata, GarmentTransformResult} from '../types/garment';

export function useGarmentTransform(
  landmarks: NormalizedLandmark[] | null,
  garment: GarmentMetadata | null,
): GarmentTransformResult | null {
  const [transform, setTransform] = useState<GarmentTransformResult | null>(null);

  useEffect(() => {
    if (landmarks && garment) {
      const result = computeGarmentTransform(landmarks, garment);
      setTransform(result);
    } else {
      setTransform(null);
    }
  }, [landmarks, garment]);

  return transform;
}
