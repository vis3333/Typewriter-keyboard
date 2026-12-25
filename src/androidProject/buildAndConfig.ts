export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'yaml' | 'python' | 'markdown' | 'properties';
  category: 'Build & CI' | 'Manifest & Res' | 'IME Engine' | 'Audio & Haptics' | 'UI & Themes' | 'Companion App';
  description: string;
  content: string;
}

export const BUILD_AND_CONFIG_FILES: AndroidProjectFile[] = [
  {
    path: '.github/workflows/build_apk.yml',
    language: 'yaml',
    category: 'Build & CI',
    description: 'GitHub Actions workflow compiling Debug & Release APKs with JDK 17 and copying outputs to /release-apk.',
    content: `name: Build TypeCraft IME APK

on:
  push:
    branches: [ main, master ]
  pull_request:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-android:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v6

      - name: Set up JDK 17
        uses: actions/setup-java@v5
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Set up Python 3 for switch audio generation
        uses: actions/setup-python@v6
        with:
          python-version: '3.12'

      - name: Ensure procedural WAV switch assets exist
        run: |
          if [ ! -f app/src/main/res/raw/remington_key.wav ]; then
            python3 scripts/generate_switch_audio.py
          fi

      - name: Accept Android SDK licenses & install SDK 35
        run: |
          set +o pipefail
          SDK_DIR="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          echo "ANDROID_HOME=\$SDK_DIR" >> "\$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=\$SDK_DIR" >> "\$GITHUB_ENV"
          echo "sdk.dir=\$SDK_DIR" > local.properties
          SDKMANAGER="\$SDK_DIR/cmdline-tools/latest/bin/sdkmanager"
          if [ ! -x "\$SDKMANAGER" ]; then
            SDKMANAGER="\$(command -v sdkmanager)"
          fi
          yes | "\$SDKMANAGER" --licenses > /dev/null || true
          yes | "\$SDKMANAGER" "platforms;android-35" "build-tools;35.0.0" "platform-tools"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v6
        with:
          gradle-version: '8.10.2'

      - name: Build Debug APK
        run: |
          set -o pipefail
          gradle assembleDebug --stacktrace --no-daemon 2>&1 | tee /tmp/gradle-debug.log

      - name: Build Unsigned Release APK
        run: |
          set -o pipefail
          gradle assembleRelease --stacktrace --no-daemon 2>&1 | tee /tmp/gradle-release.log

      - name: Publish Gradle error details to Summary
        if: failure()
        run: |
          {
            echo "### Gradle Failure Details"
            for log in /tmp/gradle-debug.log /tmp/gradle-release.log; do
              if [ -f "\$log" ]; then
                echo "#### \$(basename "\$log")"
                echo '\`\`\`'
                grep -E "^(e: |> Task .* FAILED|FAILURE:|Caused by:|\\* What went wrong:)" "\$log" | head -n 40 || true
                echo "--- Last 50 lines ---"
                tail -n 50 "\$log"
                echo '\`\`\`'
              fi
            done
          } >> "\$GITHUB_STEP_SUMMARY"

      - name: Copy compiled APKs to release-apk directory
        run: |
          mkdir -p release-apk
          cp app/build/outputs/apk/debug/app-debug.apk release-apk/TypeCraft-IME-debug.apk
          if [ -f app/build/outputs/apk/release/app-release-unsigned.apk ]; then
            cp app/build/outputs/apk/release/app-release-unsigned.apk release-apk/TypeCraft-IME-release-unsigned.apk
          elif [ -f app/build/outputs/apk/release/app-release.apk ]; then
            cp app/build/outputs/apk/release/app-release.apk release-apk/TypeCraft-IME-release.apk
          fi
          ls -lh release-apk/

      - name: Upload Debug APK artifact
        uses: actions/upload-artifact@v6
        with:
          name: TypeCraft-IME-Debug-APK
          path: release-apk/TypeCraft-IME-debug.apk
          retention-days: 30

      - name: Upload Release APK artifact
        uses: actions/upload-artifact@v6
        with:
          name: TypeCraft-IME-Release-APK
          path: release-apk/TypeCraft-IME-release*.apk
          retention-days: 30
`,
  },
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    category: 'Build & CI',
    description: 'Gradle project name and repository declarations.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "TypeCraftIME"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    category: 'Build & CI',
    description: 'Root Gradle build script configuring AGP, Kotlin 2.0, and Compose Compiler plugins.',
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    category: 'Build & CI',
    description: 'Gradle daemon memory, AndroidX flags, and Kotlin code style.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    language: 'properties',
    category: 'Build & CI',
    description: 'Gradle wrapper version pinned to 8.10.2 for JDK 17 compatibility.',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.10.2-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    category: 'Build & CI',
    description: 'App module Gradle script targeting SDK 35 (min SDK 26) with Compose, Material 3, and DataStore.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.typecraft.ime"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.typecraft.ime"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }

    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.12.01")
    implementation(composeBom)
    androidTestImplementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Lifecycle & SavedState bridges for InputMethodService hosting Jetpack Compose
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-ktx:2.8.7")
    implementation("androidx.savedstate:savedstate-ktx:1.2.1")

    // DataStore Preferences for local user configuration
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'properties',
    category: 'Build & CI',
    description: 'ProGuard keep rules for the InputMethodService entry point.',
    content: `-keep public class com.typecraft.ime.ime.TypeCraftInputMethodService { *; }
-keep public class com.typecraft.ime.ime.LifecycleInputMethodService { *; }
-keepclassmembers class * extends androidx.lifecycle.ViewModel {
    <init>(...);
}
`,
  },
  {
    path: 'scripts/generate_switch_audio.py',
    language: 'python',
    category: 'Audio & Haptics',
    description: 'Zero-dependency Python script synthesizing all 8 mechanical switch PCM16 .wav resources into app/src/main/res/raw/.',
    content: `#!/usr/bin/env python3
"""
Procedurally synthesizes TypeCraft IME's mechanical switch WAV audio files
into app/src/main/res/raw/ using only Python's standard library.
"""
import math
import os
import random
import struct
import wave

SAMPLE_RATE = 44100
OUT_DIR = os.path.join("app", "src", "main", "res", "raw")


def save_wav(filename: str, samples: list[float]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))
    print(f"Generated {path} ({len(samples)} samples)")


def synth_remington_key(is_space: bool) -> list[float]:
    rng = random.Random(204 if is_space else 101)
    duration = 0.088 if is_space else 0.072
    length = int(SAMPLE_RATE * duration)
    out = []
    lp = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp = lp * 0.62 + noise * 0.38
        hp = noise - lp
        strike = math.exp(-t / (0.0085 if is_space else 0.0052))
        body = math.exp(-t / (0.022 if is_space else 0.015))
        metal = math.exp(-t / 0.011)
        platen_freq = 132.0 if is_space else 196.0
        platen = math.sin(2.0 * math.pi * platen_freq * (1.0 - t * 3.5) * t) * body * 0.42
        click = (hp * 0.75 + noise * 0.25) * strike * (0.65 if is_space else 0.9)
        ring = (
            math.sin(2.0 * math.pi * (640.0 if is_space else 1480.0) * t) * metal * 0.14
            + math.sin(2.0 * math.pi * (980.0 if is_space else 2890.0) * t)
            * math.exp(-t / 0.004)
            * 0.09
        )
        bounce = 0.0
        if t > 0.016:
            bounce = math.exp(-(t - 0.016) / 0.0038) * (
                noise * 0.28 + math.sin(2.0 * math.pi * 390.0 * t) * 0.12
            )
        out.append((platen + click + ring + bounce) * 0.92)
    return out


def synth_remington_bell() -> list[float]:
    length = int(SAMPLE_RATE * 0.75)
    out = []
    for i in range(length):
        t = i / SAMPLE_RATE
        env = math.exp(-t / 0.26) * (1.0 - math.exp(-t / 0.0012))
        f1 = math.sin(2.0 * math.pi * 2460.0 * t) * 0.48
        f2 = math.sin(2.0 * math.pi * 4930.0 * t) * 0.26 * math.exp(-t / 0.16)
        f3 = math.sin(2.0 * math.pi * 7280.0 * t) * 0.14 * math.exp(-t / 0.08)
        f4 = math.sin(2.0 * math.pi * 3710.0 * t) * 0.10 * math.exp(-t / 0.12)
        out.append((f1 + f2 + f3 + f4) * env * 0.70)
    return out


def synth_remington_return() -> list[float]:
    bell = synth_remington_bell()
    rng = random.Random(303)
    length = int(SAMPLE_RATE * 0.56)
    out = []
    band = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        sample = bell[i] * 0.62 if i < len(bell) else 0.0
        if 0.04 <= t <= 0.34:
            st = (t - 0.04) / 0.30
            env = math.sin(math.pi * st) * 0.68
            ratchet_freq = 26.0 + 22.0 * (1.0 - st)
            ratchet = abs(math.sin(math.pi * ratchet_freq * (t - 0.04))) ** 10
            n = rng.uniform(-1.0, 1.0)
            band = band * 0.8 + n * 0.2
            sample += (band * 0.45 + ratchet * n * 0.55) * env * 0.52
        if t >= 0.335:
            dt = t - 0.335
            sample += (
                math.sin(2.0 * math.pi * 118.0 * dt) * 0.48 + rng.uniform(-1.0, 1.0) * 0.28
            ) * math.exp(-dt / 0.018)
        out.append(sample)
    return out


def synth_mx_blue(is_space: bool) -> list[float]:
    rng = random.Random(505 if is_space else 404)
    duration = 0.070 if is_space else 0.056
    length = int(SAMPLE_RATE * duration)
    out = []
    lp = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        n = rng.uniform(-1.0, 1.0)
        lp = lp * 0.5 + n * 0.5
        hp = n - lp
        snap = (
            math.sin(2.0 * math.pi * (2150.0 if is_space else 3420.0) * t) * 0.38
            + hp * 0.72
        ) * math.exp(-t / 0.0024)
        bottom = 0.0
        if t > 0.011:
            bt = t - 0.011
            bottom = (
                math.sin(2.0 * math.pi * (280.0 if is_space else 410.0) * bt) * 0.36
                + lp * 0.42
                + math.sin(2.0 * math.pi * 1920.0 * bt) * 0.16
            ) * math.exp(-bt / (0.011 if is_space else 0.0075))
        out.append((snap + bottom) * 0.92)
    return out


def synth_thock(is_space: bool) -> list[float]:
    rng = random.Random(707 if is_space else 606)
    duration = 0.105 if is_space else 0.088
    length = int(SAMPLE_RATE * duration)
    out = []
    lp1 = 0.0
    lp2 = 0.0
    for i in range(length):
        t = i / SAMPLE_RATE
        n = rng.uniform(-1.0, 1.0)
        lp1 = lp1 * 0.87 + n * 0.13
        lp2 = lp2 * 0.91 + lp1 * 0.09
        base = 132.0 if is_space else 184.0
        drop = math.exp(-t / 0.018)
        body = math.sin(2.0 * math.pi * (base + base * 1.15 * drop) * t)
        sub = math.sin(2.0 * math.pi * (76.0 if is_space else 98.0) * t) * 0.45
        env = math.exp(-t / (0.025 if is_space else 0.019)) * (1.0 - math.exp(-t / 0.0018))
        cap = math.sin(2.0 * math.pi * (510.0 if is_space else 690.0) * t) * math.exp(-t / 0.0065) * 0.24
        damped = lp2 * math.exp(-t / 0.014) * 0.55
        out.append(((body * 0.65 + sub) * env + cap + damped) * 0.95)
    return out


if __name__ == "__main__":
    save_wav("remington_key.wav", synth_remington_key(False))
    save_wav("remington_space.wav", synth_remington_key(True))
    save_wav("remington_bell.wav", synth_remington_bell())
    save_wav("remington_return.wav", synth_remington_return())
    save_wav("mx_blue_key.wav", synth_mx_blue(False))
    save_wav("mx_blue_space.wav", synth_mx_blue(True))
    save_wav("thock_key.wav", synth_thock(False))
    save_wav("thock_space.wav", synth_thock(True))
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Declares MainActivity, TypeCraftInputMethodService with BIND_INPUT_METHOD, and VIBRATE permission.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />

    <application
        android:name=".TypeCraftApp"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.TypeCraftIME">

        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".ime.TypeCraftInputMethodService"
            android:exported="true"
            android:label="@string/ime_name"
            android:permission="android.permission.BIND_INPUT_METHOD">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/xml/method.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Android InputMethod metadata registering English (US) subtype and companion settings activity.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.typecraft.ime.ui.MainActivity"
    android:supportsSwitchingToNextInputMethod="true">

    <subtype
        android:imeSubtypeLocale="en_US"
        android:imeSubtypeMode="keyboard"
        android:isAsciiCapable="true"
        android:label="@string/subtype_en_us" />
</input-method>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Application strings for launcher, IME picker, and subtype labels.',
    content: `<resources>
    <string name="app_name">TypeCraft IME</string>
    <string name="ime_name">TypeCraft Mechanical Keyboard</string>
    <string name="subtype_en_us">English (US) · Mechanical</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Base Material window and launcher colors.',
    content: `<resources>
    <color name="paper_canvas">#F4F2EE</color>
    <color name="olivetti_crimson">#C2312B</color>
    <color name="ink_charcoal">#171717</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Base Material 3 edge-to-edge host theme.',
    content: `<resources>
    <style name="Theme.TypeCraftIME" parent="android:Theme.Material.Light.NoActionBar">
        <item name="android:windowBackground">@color/paper_canvas</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Adaptive launcher icon background vector.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#C2312B"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Adaptive launcher icon foreground shaped like a sculpted mechanical keycap.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Bevel Shadow -->
    <path
        android:fillColor="#9A9180"
        android:pathData="M30,36h48a8,8 0 0 1 8,8v30a8,8 0 0 1 -8,8h-48a8,8 0 0 1 -8,-8v-30a8,8 0 0 1 8,-8z" />
    <!-- Ivory Keycap Face -->
    <path
        android:fillColor="#F6F2E8"
        android:pathData="M30,30h48a8,8 0 0 1 8,8v28a8,8 0 0 1 -8,8h-48a8,8 0 0 1 -8,-8v-28a8,8 0 0 1 8,-8z" />
    <!-- Typebar 'T' Legend -->
    <path
        android:fillColor="#221F1A"
        android:pathData="M42,42h24v6h-9v16h-6v-16h-9z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    language: 'xml',
    category: 'Manifest & Res',
    description: 'Adaptive launcher icon definition.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    category: 'Build & CI',
    description: 'Quick-start instructions for Android Studio and GitHub Actions APK builds.',
    content: `# TypeCraft IME

A native Android mechanical and vintage typewriter keyboard built with **Kotlin**, **Jetpack Compose**, **SoundPool**, **VibrationEffect**, and **DataStore Preferences**.

## Features
- \`LifecycleInputMethodService\` bridging Jetpack Compose safely inside Android's \`InputMethodService\`.
- 4 hot-swappable themes: **1950s Olivetti Cream**, **Retro Macintosh**, **Cyberpunk Translucent**, and **Matte Stealth**.
- Zero-latency \`SoundPool\` engine (\`maxStreams = 8\`) with 4 switch profiles and organic \`0.95f..1.05f\` pitch variance:
  - Vintage Remington Typewriter (clack + metallic bell ding + carriage return slide on Enter)
  - Cherry MX Blue
  - Creamy Thock (Linear)
  - Silent Mode
- \`VibratorManager\` / \`Vibrator\` haptic manager with adjustable intensity slider.
- 3D keycap spring travel (\`3.dp\`), bevel collapse, floating key popups, and long-press accent strips.
- QWERTY, \`?123\`, and \`=\\<\` layouts, Shift / Caps Lock (double-tap), accelerating backspace, double-tap spacebar for \`. \`, auto-capitalization, spacebar cursor scrubbing, dynamic Enter action icons, clipboard history (10 items), and live WPM counter.

## Build with Android Studio
1. Open this folder in Android Studio (Ladybug or newer) with JDK 17.
2. Audio assets are already bundled in \`app/src/main/res/raw/*.wav\` (regenerate anytime with \`python3 scripts/generate_switch_audio.py\`).
3. Run \`./gradlew assembleDebug\` or launch the \`app\` configuration on an Android 8.0+ (API 26–35) device.

## Automatic APK Builds via GitHub Actions
Push this repository to GitHub. The workflow at \`.github/workflows/build_apk.yml\` compiles both Debug and Release APKs on every push, copies them to \`release-apk/\`, and uploads them as downloadable Actions artifacts.
`,
  },
];
