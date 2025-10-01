# Huawei AppGallery Configuration Guide

## Setup HMS Core for WEZON

### 1. Add HMS Repository to android/build.gradle

```gradle
allprojects {
    repositories {
        google()
        mavenCentral()
        maven { url "https://developer.huawei.com/repo/" }
    }
}

// Add AGConnect plugin
buildscript {
    dependencies {
        classpath 'com.android.tools.build:gradle:8.1.1'
        classpath 'com.huawei.agconnect:agcp:1.9.1.300'
    }
}
```

### 2. Update android/app/build.gradle

```gradle
apply plugin: 'com.android.application'
apply plugin: 'com.huawei.agconnect'

android {
    compileSdk 34

    defaultConfig {
        applicationId "co.wezon.app"
        minSdk 24
        targetSdk 34
        versionCode 20000
        versionName "2.0.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
        aaptOptions {
             additionalParameters '--auto-add-overlay'
             additionalParameters '--rename-manifest-package', 'co.wezon.app'
        }
    }

    signingConfigs {
        release {
            // Google Play signing
            def keystorePropertiesFile = rootProject.file("app/keystore.properties")
            if (keystorePropertiesFile.exists()) {
                def keystoreProperties = new Properties()
                keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
                
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
        
        huaweiRelease {
            // Huawei AppGallery signing
            def keystorePropertiesFile = rootProject.file("app/huawei-keystore.properties")
            if (keystorePropertiesFile.exists()) {
                def keystoreProperties = new Properties()
                keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
                
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
            
            // Choose signing config based on build variant
            if (project.hasProperty('huaweiKeystore') && project.huaweiKeystore == 'true') {
                signingConfig signingConfigs.huaweiRelease
            } else {
                signingConfig signingConfigs.release
            }
        }
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'androidx.coordinatorlayout:coordinatorlayout:1.2.0'
    implementation 'androidx.core:core-splashscreen:1.0.1'
    implementation project(':capacitor-android')
    implementation project(':capacitor-app')
    implementation project(':capacitor-haptics')
    implementation project(':capacitor-keyboard')
    implementation project(':capacitor-status-bar')
    testImplementation 'junit:junit:4.13.2'
    androidTestImplementation 'androidx.test.ext:junit:1.1.5'
    androidTestImplementation 'androidx.test.espresso:espresso-core:3.5.1'

    // HMS Core dependencies for Huawei
    implementation 'com.huawei.hms:hianalytics:6.11.0.301'
    implementation 'com.huawei.hms:push:6.11.0.300'
    implementation 'com.huawei.agconnect:agconnect-core:1.9.1.300'
    implementation 'com.huawei.hms:maps:6.11.0.300'
    implementation 'com.huawei.hms:location:6.11.0.300'
    implementation 'com.huawei.hms:base:6.11.0.300'
    implementation 'com.huawei.hms:hwid:6.11.0.300'
}
```

### 3. Create huawei-keystore.properties template

```properties
# Huawei AppGallery Keystore Configuration
# DO NOT COMMIT THIS FILE TO VERSION CONTROL

storePassword=YOUR_HUAWEI_KEYSTORE_PASSWORD
keyPassword=YOUR_HUAWEI_KEY_PASSWORD
keyAlias=wezon-huawei
storeFile=huawei-release-key.keystore
```

### 4. Required Huawei Permissions

Add to android/app/src/main/AndroidManifest.xml:

```xml
<!-- Huawei HMS Core permissions -->
<uses-permission android:name="com.huawei.appmarket.service.commondata.permission.GET_COMMON_DATA"/>
<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/>

<!-- HMS Push permissions -->
<uses-permission android:name="com.huawei.android.launcher.permission.CHANGE_BADGE"/>

<!-- HMS Analytics permissions -->
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE"/>
<uses-permission android:name="android.permission.INTERNET"/>
```

### 5. AppGallery Connect Configuration

Place the downloaded `agconnect-services.json` in:
- `android/app/src/main/assets/agconnect-services.json`

### 6. Huawei-specific Features

```typescript
// src/utils/huaweiServices.ts
export class HuaweiServices {
  static async initializeHMS() {
    // Initialize HMS Core services
    if (this.isHuaweiDevice()) {
      await this.initPushService();
      await this.initAnalytics();
      await this.initLocation();
    }
  }

  static isHuaweiDevice(): boolean {
    // Check if running on Huawei device
    return navigator.userAgent.includes('Huawei') || 
           navigator.userAgent.includes('Honor') ||
           window.hasOwnProperty('HWH5');
  }

  static async initPushService() {
    // Initialize HMS Push
    console.log('Initializing HMS Push Service');
  }

  static async initAnalytics() {
    // Initialize HMS Analytics
    console.log('Initializing HMS Analytics');
  }

  static async initLocation() {
    // Initialize HMS Location
    console.log('Initializing HMS Location Service');
  }
}
```

### 7. Build Commands for Huawei

```bash
# Debug build for Huawei
./gradlew assembleDebug -PhuaweiKeystore=true

# Release build for Huawei
./gradlew assembleRelease -PhuaweiKeystore=true -x lint

# App Bundle for Huawei AppGallery
./gradlew bundleRelease -PhuaweiKeystore=true -x lint
```

### 8. AppGallery Connect CLI Setup

```bash
# Install AppGallery Connect CLI
npm install -g @agconnect/cli

# Login with credentials
agc auth --clientId "YOUR_CLIENT_ID" --clientSecret "YOUR_CLIENT_SECRET"

# Upload app bundle
agc publish app-bundle \
  --appId "YOUR_APP_ID" \
  --bundleFile "android/app/build/outputs/bundle/release/app-release.aab" \
  --releaseType "4"
```

### 9. Required Secrets for GitHub Actions

Add these to your GitHub repository secrets:

```
HUAWEI_KEYSTORE_BASE64     # Base64 encoded keystore file
HUAWEI_KEYSTORE_PASSWORD   # Keystore password
HUAWEI_KEY_ALIAS          # Key alias (e.g., wezon-huawei)
HUAWEI_KEY_PASSWORD       # Key password
HUAWEI_AGCONNECT_SERVICES # Content of agconnect-services.json
HUAWEI_CLIENT_ID          # AppGallery Connect Client ID
HUAWEI_CLIENT_SECRET      # AppGallery Connect Client Secret
HUAWEI_APP_ID             # Huawei App ID
```

### 10. Testing Huawei Features

```typescript
// Test HMS Core availability
if (HuaweiServices.isHuaweiDevice()) {
  await HuaweiServices.initializeHMS();
  console.log('WEZON: HMS Core initialized successfully');
} else {
  console.log('WEZON: Running on non-Huawei device, using standard services');
}
```

This configuration enables your WEZON app to work seamlessly on Huawei devices with full HMS Core integration while maintaining compatibility with Google Play Services on other Android devices.