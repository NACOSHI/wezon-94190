# Android Build Configuration Fix

After running `npx cap add android`, update these files to fix the Java 21 compatibility issue:

## 1. Update android/app/build.gradle

Add this to the `android` block:
```gradle
android {
    compileSdk 34
    
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
    
    defaultConfig {
        applicationId "co.wezon.app"
        minSdk 23
        targetSdk 34
        versionCode 1
        versionName "1.0"
    }
}
```

## 2. Update android/build.gradle

Update the dependencies block:
```gradle
buildscript {
    dependencies {
        classpath 'com.android.tools.build:gradle:8.1.0'
    }
}
```

## 3. Update android/gradle/wrapper/gradle-wrapper.properties

Set the Gradle version:
```
distributionUrl=https\://services.gradle.org/distributions/gradle-8.0-all.zip
```

## 4. Build Commands

After making these changes:
```bash
npm run build
npx cap sync android
npx cap run android --release
```

## 5. For Signed Release Build

1. Generate keystore:
```bash
keytool -genkey -v -keystore wezon-release-key.keystore -alias wezon -keyalg RSA -keysize 2048 -validity 10000
```

2. Add signing config to android/app/build.gradle:
```gradle
android {
    signingConfigs {
        release {
            keyAlias 'wezon'
            keyPassword 'your-key-password'
            storeFile file('wezon-release-key.keystore')
            storePassword 'your-store-password'
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

3. Build signed AAB:
```bash
cd android
./gradlew bundleRelease
```