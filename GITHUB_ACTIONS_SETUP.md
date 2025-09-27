# GitHub Actions Secrets Setup Guide

## 🔐 Required Repository Secrets for CI/CD

### iOS Secrets (Required for App Store distribution)

#### Apple Developer Certificates
1. **`IOS_CERTIFICATE_BASE64`**
   - Export your distribution certificate (.p12) from Keychain Access
   - Convert to base64: `base64 -i certificate.p12 | pbcopy`

2. **`IOS_CERTIFICATE_PASSWORD`**
   - Password used when exporting the .p12 certificate

3. **`IOS_PROVISIONING_PROFILE_BASE64`**
   - Download distribution provisioning profile from Apple Developer Portal
   - Convert to base64: `base64 -i profile.mobileprovision | pbcopy`

4. **`APPLE_TEAM_ID`**
   - Your Apple Developer Team ID (found in Apple Developer Portal)

5. **`KEYCHAIN_PASSWORD`**
   - Any secure password for temporary keychain (e.g., generated UUID)

#### App Store Connect API (Optional - for automatic uploads)
6. **`APP_STORE_CONNECT_API_KEY_ID`**
   - API Key ID from App Store Connect → Users and Access → Keys

7. **`APP_STORE_CONNECT_ISSUER_ID`**
   - Issuer ID from App Store Connect → Users and Access → Keys

8. **`APP_STORE_CONNECT_API_PRIVATE_KEY`**
   - Contents of the downloaded .p8 private key file

### Android Secrets (Required for Google Play distribution)

#### Android Signing
1. **`ANDROID_KEYSTORE_BASE64`**
   - Convert your keystore to base64: `base64 -i wezon-release-key.keystore | pbcopy`

2. **`ANDROID_KEYSTORE_PASSWORD`**
   - Your keystore password (currently: `1234567`)

3. **`ANDROID_KEY_ALIAS`**
   - Your key alias (currently: `wezon`)

4. **`ANDROID_KEY_PASSWORD`**
   - Your key password (currently: `1234567`)

#### Google Play Console (Optional - for automatic uploads)
5. **`GOOGLE_PLAY_SERVICE_ACCOUNT`**
   - Service account JSON key for Google Play Console API access

## 📋 Step-by-Step Setup

### 1. Setup GitHub Repository Secrets
1. Go to your GitHub repository: `https://github.com/YOUR_USERNAME/WEZON`
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **"New repository secret"**
4. Add each secret from the lists above

### 2. iOS Setup Process

#### A. Apple Developer Account Requirements
- Active Apple Developer Program membership ($99/year)
- App registered in App Store Connect
- Distribution certificate created
- Provisioning profile for app store distribution

#### B. Create iOS Distribution Certificate
1. Open **Keychain Access** on Mac
2. Go to **Certificate Assistant** → **Request a Certificate from a Certificate Authority**
3. Save certificate request to disk
4. Upload to Apple Developer Portal → **Certificates** → **Distribution**
5. Download the certificate and double-click to install in Keychain
6. Export as .p12 file with password

#### C. Create Provisioning Profile
1. Go to Apple Developer Portal → **Profiles**
2. Create new **App Store Distribution** profile
3. Select your app ID (`co.wezon.app`)
4. Select your distribution certificate
5. Download the .mobileprovision file

#### D. Convert to Base64
```bash
# On macOS/Linux
base64 -i DistributionCertificate.p12 | pbcopy
base64 -i AppStore_Distribution.mobileprovision | pbcopy

# On Windows (PowerShell)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("certificate.p12")) | Set-Clipboard
[Convert]::ToBase64String([IO.File]::ReadAllBytes("profile.mobileprovision")) | Set-Clipboard
```

### 3. Android Setup Process

#### A. Convert Existing Keystore
```powershell
# Convert your existing keystore to base64
[Convert]::ToBase64String([IO.File]::ReadAllBytes("android\app\wezon-release-key.keystore")) | Set-Clipboard
```

#### B. Your Current Android Values
- **Keystore Password:** `1234567`
- **Key Alias:** `wezon`
- **Key Password:** `1234567`
- **Store File:** Already created at `android/app/wezon-release-key.keystore`

### 4. Google Play Console Setup (Optional)

#### A. Enable Google Play Console API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Enable **Google Play Console API**

#### B. Create Service Account
1. Go to **IAM & Admin** → **Service Accounts**
2. Create new service account
3. Download JSON key file

#### C. Grant Access in Play Console
1. Go to [Google Play Console](https://play.google.com/console/)
2. **Setup** → **API access**
3. Link your Google Cloud project
4. Grant access to your service account

## 🚀 Usage Instructions

### Manual Workflow Trigger
1. Go to your GitHub repository
2. Click **Actions** tab
3. Select **"iOS Build"** or **"Android Build"**
4. Click **"Run workflow"**
5. Choose build type and run

### Automatic Triggers
- **Push to main/develop:** Builds release APK/IPA
- **Pull Request:** Builds debug versions
- **Git Tags (v*):** Builds and uploads to stores

### Create Release
```bash
# Tag and push for automatic store upload
git tag v1.0.0
git push origin v1.0.0
```

## 📦 What You'll Get

### After Setup, Each Build Provides:
- ✅ **iOS IPA file** (signed and ready for App Store)
- ✅ **Android APK file** (signed and ready for distribution)
- ✅ **Android AAB file** (optimized for Google Play Store)
- ✅ **Automatic uploads** to app stores (on git tags)
- ✅ **Build artifacts** downloadable from GitHub Actions

### Build Outputs Location:
- GitHub Actions → Artifacts section
- Retention: 30 days for release builds, 7 days for debug

## 🔧 Troubleshooting

### iOS Common Issues:
- **"Code signing error"** → Check certificate and provisioning profile secrets
- **"No matching provisioning profile"** → Ensure bundle ID matches
- **"Invalid team"** → Verify Apple Team ID

### Android Common Issues:
- **"Keystore not found"** → Check base64 encoding of keystore
- **"Wrong password"** → Verify keystore and key passwords
- **"Upload failed"** → Check Google Play service account permissions

## 💡 Benefits of This Setup:

1. **🔄 Automated Builds:** No need for local Xcode on macOS
2. **☁️ Cloud Infrastructure:** Uses GitHub's macOS runners
3. **📱 Multi-Platform:** Both iOS and Android from single repository
4. **🚀 Store Integration:** Automatic uploads to App Store and Play Store
5. **🔐 Secure:** All certificates stored as encrypted secrets
6. **📊 Visibility:** Build status and logs in GitHub Actions
7. **💰 Cost-Effective:** Free for public repos, affordable for private