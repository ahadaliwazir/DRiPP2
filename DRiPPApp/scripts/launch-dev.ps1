# launch-dev.ps1 - Start Android emulator + Metro + build in one command
# Usage: powershell -ExecutionPolicy Bypass -File scripts/launch-dev.ps1

$ErrorActionPreference = 'Continue'
$AVD_NAME = 'Medium_Phone_API_36.1'
$EMULATOR = "$env:ANDROID_HOME\emulator\emulator.exe"
$ADB = "$env:ANDROID_HOME\platform-tools\adb.exe"

Write-Host ''
Write-Host '========================================' -ForegroundColor Cyan
Write-Host '  DRiPP - Live Preview Launcher' -ForegroundColor Cyan
Write-Host '========================================' -ForegroundColor Cyan
Write-Host ''

# --- Step 1: Launch emulator (if not already running) ---
$runningDevices = & $ADB devices 2>$null | Select-String 'emulator-'
if ($runningDevices) {
    Write-Host '[OK] Emulator already running.' -ForegroundColor Green
} else {
    Write-Host "[>>] Starting emulator: $AVD_NAME ..." -ForegroundColor Yellow
    Start-Process -FilePath $EMULATOR -ArgumentList '-avd', $AVD_NAME, '-no-snapshot-load' -WindowStyle Normal
    Write-Host '[..] Waiting for emulator to boot...' -ForegroundColor Yellow
    & $ADB wait-for-device
    # Wait for boot to complete
    $booted = $false
    for ($i = 0; $i -lt 60; $i++) {
        $bootAnim = & $ADB shell getprop sys.boot_completed 2>$null
        if ($bootAnim -match '1') {
            $booted = $true
            break
        }
        Start-Sleep -Seconds 2
    }
    if ($booted) {
        Write-Host '[OK] Emulator booted successfully!' -ForegroundColor Green
    } else {
        Write-Host '[!!] Emulator may not have fully booted. Continuing anyway...' -ForegroundColor Red
    }
}

Write-Host ''

# --- Step 2: Start Metro bundler in a new terminal ---
Write-Host '[>>] Starting Metro bundler...' -ForegroundColor Yellow
$projectDir = (Resolve-Path "$PSScriptRoot\..").Path
Start-Process powershell -ArgumentList '-NoExit', '-Command', "cd '$projectDir'; npx react-native start"

# Give Metro a few seconds to initialize
Start-Sleep -Seconds 5

# --- Step 3: Build and deploy to emulator ---
Write-Host '[>>] Building and deploying to emulator...' -ForegroundColor Yellow
Write-Host ''
Set-Location $projectDir
npx react-native run-android

Write-Host ''
Write-Host '========================================' -ForegroundColor Green
Write-Host '  DRiPP is running! Fast Refresh is ON' -ForegroundColor Green
Write-Host '  Save any file to see instant updates' -ForegroundColor Green
Write-Host '========================================' -ForegroundColor Green
