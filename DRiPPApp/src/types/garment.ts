/**
 * Garment types and metadata for DRiPP 3D rendering pipeline.
 */

export type GarmentCategory = 'top' | 'bottom' | 'fullbody' | 'outerwear';

export interface GarmentMetadata {
  id: string;
  name: string;
  modelUri: string; // Path or URL to GLB file
  thumbnailUri: string; // Path or URL to thumbnail image
  category: GarmentCategory;
  referenceShoulderWidth: number; // Width the model was designed for (NDC units)
  referenceTorsoLength: number; // Torso length the model was designed for
  verticalOffset: number; // Y-offset from shoulder midpoint
  pitchSensitivity: number; // Forward/back tilt sensitivity
  yawSensitivity: number; // Left/right turn sensitivity
  anchorPoints: 'shoulders' | 'hips'; // Primary skeletal anchor
  color?: string; // Primary color for UI display
  description?: string;
  price?: number;
}

export interface GarmentTransformResult {
  position: {x: number; y: number; z: number};
  rotation: {x: number; y: number; z: number};
  scale: {x: number; y: number; z: number};
}

export interface GarmentCatalogItem {
  id: string;
  name: string;
  thumbnailUri: string;
  category: GarmentCategory;
  color: string;
  price: number;
  isNew?: boolean;
  isFavorite?: boolean;
}

export type GarmentLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error';
