// Mock for react-native-vision-camera on web
export function useCameraPermission() {
  return { hasPermission: false, requestPermission: () => Promise.resolve(false) };
}

export function useCameraDevice() {
  return null;
}

export function useFrameProcessor() {
  return undefined;
}

export function Camera() {
  return null;
}
