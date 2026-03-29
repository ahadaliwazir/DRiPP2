---
description: Launch Android emulator + Metro + build for live preview development
---

# Live Preview — Android Emulator + Fast Refresh

## One-Command Launch

// turbo
```
cd c:\Users\khazi\OneDrive\Desktop\fyp\Dripp\DRiPPApp
npm run dev
```

This runs `scripts/launch-dev.ps1`, which:
1. Starts the Android emulator (`Medium_Phone_API_36.1`) if not already running
2. Launches Metro bundler in a new terminal window
3. Builds and deploys the app to the emulator

## Manual Step-by-Step (if you prefer)

### 1. Start the emulator
// turbo
```
& "$env:ANDROID_HOME\emulator\emulator.exe" -avd Medium_Phone_API_36.1
```

### 2. Start Metro bundler (in a separate terminal)
// turbo
```
cd c:\Users\khazi\OneDrive\Desktop\fyp\Dripp\DRiPPApp
npx react-native start
```

### 3. Build and deploy (in another terminal)
// turbo
```
cd c:\Users\khazi\OneDrive\Desktop\fyp\Dripp\DRiPPApp
npx react-native run-android
```

## How Fast Refresh Works

- **Enabled by default** in React Native 0.84.1
- Save any `.tsx` or `.ts` file → the app updates instantly on the emulator
- State is preserved for functional components using hooks
- Shake the device (or press `d` in Metro) to open the developer menu

## Troubleshooting

- **Emulator not starting**: Make sure `ANDROID_HOME` is set to `C:\Users\khazi\AppData\Local\Android\Sdk`
- **Build fails**: Run `cd android && ./gradlew clean` then try again
- **Metro port busy**: Kill any process on port 8081: `npx react-native start --port 8082`
- **No device found**: Run `adb devices` to verify the emulator is connected
