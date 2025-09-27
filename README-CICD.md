# Quick Start Guide for GitHub Actions CI/CD

## 🚀 Ready to Use GitHub Actions for iOS Builds!

Your repository is now configured with professional CI/CD workflows that can build iOS apps using GitHub's macOS runners - no need for a local Mac!

### 📁 What Was Created:

```
.github/workflows/
├── ios-build.yml         # iOS build workflow (macOS runner)
├── android-build.yml     # Android build workflow (Ubuntu runner)

scripts/
├── convert-keystore.ps1  # Windows script to convert keystore to base64
└── build-local.sh        # Local development build script

GITHUB_ACTIONS_SETUP.md   # Complete setup documentation
```

### ⚡ Quick Setup (5 minutes):

#### 1. Convert Your Android Keystore
```powershell
# Run this in PowerShell to get base64 keystore for GitHub secrets
.\scripts\convert-keystore.ps1
```

#### 2. Add GitHub Secrets
Go to your GitHub repo → Settings → Secrets and variables → Actions

**Android Secrets** (Use these values):
- `ANDROID_KEYSTORE_BASE64`: (from script above)
- `ANDROID_KEYSTORE_PASSWORD`: `1234567`
- `ANDROID_KEY_ALIAS`: `wezon`
- `ANDROID_KEY_PASSWORD`: `1234567`

**iOS Secrets** (Need Apple Developer Account):
- `IOS_CERTIFICATE_BASE64`: (distribution certificate)
- `IOS_CERTIFICATE_PASSWORD`: (cert password)
- `IOS_PROVISIONING_PROFILE_BASE64`: (provisioning profile)
- `APPLE_TEAM_ID`: (your Apple team ID)
- `KEYCHAIN_PASSWORD`: (any secure password)

#### 3. Test the Workflow
1. Push code to GitHub
2. Go to Actions tab
3. Run "iOS Build" or "Android Build" manually
4. Download signed apps from Artifacts

### 🎯 What You Get:

✅ **Automated iOS builds** without owning a Mac
✅ **Signed APK and IPA files** ready for distribution  
✅ **App Store & Play Store uploads** on git tags
✅ **Professional CI/CD pipeline** with build artifacts
✅ **Multi-platform support** from single repository

### 🔄 Usage Examples:

**Manual Build:**
```bash
# Go to GitHub → Actions → Run workflow
```

**Automatic Release:**
```bash
git tag v1.0.0
git push origin v1.0.0
# Automatically builds and uploads to both app stores!
```

### 📱 Current Status:

- ✅ Android APK: `C:\Users\NewUser\Desktop\WEZON\wezon-release.apk`
- ✅ iOS Platform: Ready and synced
- ✅ CI/CD Workflows: Configured and ready
- 🔄 Next: Add secrets to GitHub repository

### 💡 Benefits:

1. **No Mac Required**: Build iOS apps using GitHub's macOS runners
2. **Automated Signing**: Handles certificates and provisioning profiles
3. **Store Integration**: Auto-upload to App Store and Play Store
4. **Cost Effective**: Free for public repos, affordable for private
5. **Professional**: Industry-standard CI/CD with proper artifact management

See `GITHUB_ACTIONS_SETUP.md` for detailed setup instructions!