/**
 * App-wide constants for DRiPP.
 */

// Branding colors (from design mockups)
export const COLORS = {
  primary: '#2E5A88',
  primaryDark: '#1E3A5F',
  primaryLight: '#4A7BB5',
  secondary: '#E8EFF7',
  accent: '#3B82F6',
  background: '#FFFFFF',
  surface: '#F8FAFB',
  surfaceAlt: '#F0F4F8',
  text: '#1A1A2E',
  textSecondary: '#6B7B8D',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  error: '#EF4444',
  success: '#10B981',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 22,
    xxxl: 28,
    title: 32,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

// Pose detection config
export const POSE_CONFIG = {
  modelComplexity: 0 as 0 | 1 | 2, // Lite model for mobile
  smoothLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
  smoothingAlpha: 0.3, // EMA smoothing factor
};

// Rendering config
export const RENDER_CONFIG = {
  targetFPS: 30,
  maxPolygons: 5000,
  textureMaxSize: 1024,
  depthScale: 0.5,
};

// Body shape options for Fit Advisor
export const BODY_SHAPES = [
  {id: 'hourglass', label: 'Hourglass', icon: '⏳'},
  {id: 'triangle', label: 'Triangle', icon: '△'},
  {id: 'apple', label: 'Apple', icon: '○'},
  {id: 'rectangle', label: 'Rectangle', icon: '□'},
  {id: 'invTriangle', label: 'Inv. Triangle', icon: '▽'},
  {id: 'pear', label: 'Pear', icon: '🍐'},
] as const;

export type BodyShapeId = (typeof BODY_SHAPES)[number]['id'];
