/**
 * patch-pose-detector.js
 * Patches vision-camera-pose-detector to work with react-native-vision-camera v4.
 * Run automatically via "postinstall" in package.json.
 */
const fs = require('fs');
const path = require('path');

const filePath = path.join(
  __dirname,
  '..',
  'node_modules',
  'vision-camera-pose-detector',
  'src',
  'index.tsx',
);

if (!fs.existsSync(filePath)) {
  console.log('[patch] vision-camera-pose-detector not found, skipping.');
  process.exit(0);
}

let content = fs.readFileSync(filePath, 'utf8');
const oldCall = "VisionCameraProxy.getFrameProcessorPlugin('detectPose')";
const newCall = "VisionCameraProxy.initFrameProcessorPlugin('detectPose', {})";

if (content.includes(oldCall)) {
  content = content.replace(oldCall, newCall);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('[patch] ✓ vision-camera-pose-detector patched for VisionCamera v4');
} else if (content.includes(newCall)) {
  console.log('[patch] vision-camera-pose-detector already patched.');
} else {
  console.log('[patch] Could not find expected code to patch. Manual review needed.');
}
