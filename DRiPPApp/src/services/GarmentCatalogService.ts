/**
 * Sample garment catalog data for DRiPP development.
 */

import type {GarmentMetadata, GarmentCatalogItem} from '../types/garment';

/**
 * Sample garment metadata — in production these would come from a backend/CDN.
 * The model URIs point to local GLB files in the assets/models directory.
 */
export const SAMPLE_GARMENTS: GarmentMetadata[] = [
  {
    id: 'tshirt-basic-white',
    name: 'Basic White Tee',
    modelUri: 'assets/models/tshirt_basic.glb',
    thumbnailUri: 'https://via.placeholder.com/150/FFFFFF/333333?text=White+Tee',
    category: 'top',
    referenceShoulderWidth: 0.4,
    referenceTorsoLength: 0.5,
    verticalOffset: -0.05,
    pitchSensitivity: 2.0,
    yawSensitivity: 3.0,
    anchorPoints: 'shoulders',
    color: '#FFFFFF',
    description: 'Classic white cotton t-shirt',
    price: 29.99,
  },
  {
    id: 'hoodie-urban-black',
    name: 'Urban Black Hoodie',
    modelUri: 'assets/models/hoodie_urban.glb',
    thumbnailUri: 'https://via.placeholder.com/150/333333/FFFFFF?text=Black+Hoodie',
    category: 'outerwear',
    referenceShoulderWidth: 0.45,
    referenceTorsoLength: 0.55,
    verticalOffset: -0.08,
    pitchSensitivity: 1.8,
    yawSensitivity: 2.5,
    anchorPoints: 'shoulders',
    color: '#333333',
    description: 'Oversized urban streetwear hoodie',
    price: 79.99,
  },
  {
    id: 'jacket-denim-blue',
    name: 'Classic Denim Jacket',
    modelUri: 'assets/models/jacket_casual.glb',
    thumbnailUri: 'https://via.placeholder.com/150/4A7BB5/FFFFFF?text=Denim+Jacket',
    category: 'outerwear',
    referenceShoulderWidth: 0.44,
    referenceTorsoLength: 0.52,
    verticalOffset: -0.06,
    pitchSensitivity: 1.5,
    yawSensitivity: 2.8,
    anchorPoints: 'shoulders',
    color: '#4A7BB5',
    description: 'Classic fit blue denim jacket',
    price: 89.99,
  },
  {
    id: 'polo-navy',
    name: 'Navy Polo Shirt',
    modelUri: 'assets/models/tshirt_basic.glb',
    thumbnailUri: 'https://via.placeholder.com/150/1E3A5F/FFFFFF?text=Navy+Polo',
    category: 'top',
    referenceShoulderWidth: 0.4,
    referenceTorsoLength: 0.48,
    verticalOffset: -0.05,
    pitchSensitivity: 2.0,
    yawSensitivity: 3.0,
    anchorPoints: 'shoulders',
    color: '#1E3A5F',
    description: 'Slim fit navy polo with collar',
    price: 49.99,
  },
  {
    id: 'bomber-olive',
    name: 'Olive Bomber Jacket',
    modelUri: 'assets/models/jacket_casual.glb',
    thumbnailUri: 'https://via.placeholder.com/150/6B8E23/FFFFFF?text=Bomber',
    category: 'outerwear',
    referenceShoulderWidth: 0.46,
    referenceTorsoLength: 0.5,
    verticalOffset: -0.07,
    pitchSensitivity: 1.6,
    yawSensitivity: 2.6,
    anchorPoints: 'shoulders',
    color: '#6B8E23',
    description: 'Military-inspired olive bomber jacket',
    price: 99.99,
  },
  {
    id: 'sweater-cream',
    name: 'Cream Cable Knit Sweater',
    modelUri: 'assets/models/hoodie_urban.glb',
    thumbnailUri: 'https://via.placeholder.com/150/FFF8DC/333333?text=Sweater',
    category: 'top',
    referenceShoulderWidth: 0.43,
    referenceTorsoLength: 0.54,
    verticalOffset: -0.06,
    pitchSensitivity: 1.9,
    yawSensitivity: 2.7,
    anchorPoints: 'shoulders',
    color: '#FFF8DC',
    description: 'Cozy cable knit sweater in cream',
    price: 69.99,
  },
];

/**
 * Convert garment metadata to catalog display items.
 */
export function toCatalogItems(garments: GarmentMetadata[]): GarmentCatalogItem[] {
  return garments.map((g, index) => ({
    id: g.id,
    name: g.name,
    thumbnailUri: g.thumbnailUri,
    category: g.category,
    color: g.color || '#CCC',
    price: g.price || 0,
    isNew: index < 2,
    isFavorite: false,
  }));
}
