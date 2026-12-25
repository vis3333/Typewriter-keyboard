# TypeCraft IME

A native Android mechanical and vintage typewriter keyboard built with **Kotlin**, **Jetpack Compose**, **SoundPool**, **VibrationEffect**, and **DataStore Preferences**.

## Features
- `LifecycleInputMethodService` bridging Jetpack Compose safely inside Android's `InputMethodService`.
- 4 hot-swappable themes: **1950s Olivetti Cream**, **Retro Macintosh**, **Cyberpunk Translucent**, and **Matte Stealth**.
- Zero-latency `SoundPool` engine (`maxStreams = 8`) with 4 switch profiles and organic `0.95f..1.05f` pitch variance:
  - Vintage Remington Typewriter (clack + metallic bell ding + carriage return slide on Enter)
  - Cherry MX Blue
  - Creamy Thock (Linear)
  - Silent Mode
- `VibratorManager` / `Vibrator` haptic manager with adjustable intensity slider.
- 3D keycap spring travel (`3.dp`), bevel collapse, floating key popups, and long-press accent strips.
- QWERTY, `?123`, and `=\<` layouts, Shift / Caps Lock (double-tap), accelerating backspace, double-tap spacebar for `. `, auto-capitalization, spacebar cursor scrubbing, dynamic Enter action icons, clipboard history (10 items), and live WPM counter.

## Build with Android Studio
1. Open this folder in Android Studio (Ladybug or newer) with JDK 17.
2. Audio assets are already bundled in `app/src/main/res/raw/*.wav` (regenerate anytime with `python3 scripts/generate_switch_audio.py`).
3. Run `./gradlew assembleDebug` or launch the `app` configuration on an Android 8.0+ (API 26–35) device.

## Automatic APK Builds via GitHub Actions
Push this repository to GitHub. The workflow at `.github/workflows/build_apk.yml` compiles both Debug and Release APKs on every push, copies them to `release-apk/`, and uploads them as downloadable Actions artifacts.
