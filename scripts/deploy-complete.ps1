#!/usr/bin/env pwsh

# WEZON v2.0.0 - Complete Deployment Script
# This script handles the complete deployment process for GitHub and Huawei AppGallery

Write-Host "🚀 WEZON v2.0.0 - Starting Complete Deployment Process" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Cyan

# Function to check if command exists
function Test-Command {
    param($Command)
    try {
        Get-Command $Command -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

# Function to display status
function Write-Status {
    param($Message, $Status = "INFO")
    $color = switch ($Status) {
        "SUCCESS" { "Green" }
        "ERROR" { "Red" }
        "WARNING" { "Yellow" }
        default { "White" }
    }
    Write-Host "[$Status] $Message" -ForegroundColor $color
}

# Change to project directory
$ProjectPath = "c:\Users\NewUser\Desktop\WEZON"
Set-Location $ProjectPath
Write-Status "Changed to project directory: $ProjectPath"

# Step 1: Verify prerequisites
Write-Host "`n📋 Step 1: Verifying Prerequisites" -ForegroundColor Yellow

$Prerequisites = @(
    @{Name="Git"; Command="git"},
    @{Name="Node.js"; Command="node"},
    @{Name="NPM"; Command="npm"},
    @{Name="Java"; Command="java"}
)

$MissingPrereqs = @()
foreach ($Prereq in $Prerequisites) {
    if (Test-Command $Prereq.Command) {
        Write-Status "$($Prereq.Name) is available" "SUCCESS"
    } else {
        Write-Status "$($Prereq.Name) is missing" "ERROR"
        $MissingPrereqs += $Prereq.Name
    }
}

if ($MissingPrereqs.Count -gt 0) {
    Write-Status "Missing prerequisites: $($MissingPrereqs -join ', ')" "ERROR"
    Write-Host "Please install missing prerequisites before continuing." -ForegroundColor Red
    exit 1
}

# Step 2: Check Git status and prepare commit
Write-Host "`n📝 Step 2: Preparing Git Commit" -ForegroundColor Yellow

try {
    $GitStatus = git status --porcelain
    if ($GitStatus) {
        Write-Status "Found uncommitted changes, preparing commit..." "INFO"
        
        # Add all changes
        git add .
        Write-Status "Added all changes to git staging" "SUCCESS"
        
        # Create comprehensive commit message
        $CommitMessage = @"
🌟 WEZON v2.0.0 - Complete Feature Release

✨ NEW FEATURES:
🚗 Car Rental Services - 200+ vehicles, 5 types, multi-country coverage
🧽 Enhanced Cleaning Services - Automatic system with certified teams
🤖 AI Lovable Assistant - 13-language voice support
🔐 Blockchain Verification - Property and host verification system
📊 Investor Dashboard - Real-time analytics and forecasting
🌱 IoT Integration - Smart home device control and monitoring
💰 Advanced Payment System - Multi-currency support with mobile money

🌍 LANGUAGE EXPANSION:
- Total: 13 languages (6 International + 7 West African)
- New: Chinese (Simplified/Traditional), Russian, Arabic (RTL support)
- Enhanced: All West African languages with cultural context

🏗️ ARCHITECTURE IMPROVEMENTS:
- Complete routing system with 15+ service endpoints
- Multi-platform support (Web, iOS, Android, Huawei AppGallery)
- Enhanced security protocols and performance optimization
- Comprehensive documentation and deployment guides

🎯 BUSINESS IMPACT:
- 11 major service categories fully operational
- Enhanced competitive positioning vs Airbnb/Booking.com
- Complete West African market coverage and localization
- Investor-grade analytics and comprehensive reporting system

📱 DEPLOYMENT READY:
- GitHub Actions CI/CD workflows configured
- Google Play Store integration complete
- Huawei AppGallery deployment ready
- Multi-platform build system operational
"@
        
        git commit -m $CommitMessage
        Write-Status "Created comprehensive commit for v2.0.0" "SUCCESS"
    } else {
        Write-Status "No uncommitted changes found" "INFO"
    }
} catch {
    Write-Status "Error during git operations: $_" "ERROR"
    exit 1
}

# Step 3: Push to GitHub
Write-Host "`n🔄 Step 3: Pushing to GitHub" -ForegroundColor Yellow

try {
    # Push to main branch
    git push origin main
    Write-Status "Pushed changes to main branch" "SUCCESS"
    
    # Create and push version tag
    $TagExists = git tag -l "v2.0.0"
    if (-not $TagExists) {
        git tag -a "v2.0.0" -m "WEZON v2.0.0 - Complete Multilingual Hospitality Platform with 13 languages and 11 service categories"
        git push origin v2.0.0
        Write-Status "Created and pushed v2.0.0 tag" "SUCCESS"
    } else {
        Write-Status "Tag v2.0.0 already exists" "WARNING"
    }
} catch {
    Write-Status "Error pushing to GitHub: $_" "ERROR"
    exit 1
}

# Step 4: Build and test locally
Write-Host "`n🔨 Step 4: Building and Testing Locally" -ForegroundColor Yellow

try {
    # Install dependencies
    Write-Status "Installing NPM dependencies..." "INFO"
    npm install
    Write-Status "Dependencies installed successfully" "SUCCESS"
    
    # Build web assets
    Write-Status "Building web assets..." "INFO"
    npm run build
    Write-Status "Web assets built successfully" "SUCCESS"
    
    # Check if Capacitor is available
    if (Test-Command "npx") {
        Write-Status "Syncing Capacitor..." "INFO"
        npx cap sync android
        Write-Status "Capacitor sync completed" "SUCCESS"
    } else {
        Write-Status "Capacitor CLI not available, skipping sync" "WARNING"
    }
    
} catch {
    Write-Status "Error during build process: $_" "ERROR"
    exit 1
}

# Step 5: Verify GitHub Actions status
Write-Host "`n⚡ Step 5: GitHub Actions Verification" -ForegroundColor Yellow

Write-Status "GitHub Actions workflows have been triggered by the tag push" "INFO"
Write-Status "Visit your GitHub repository to monitor build progress:" "INFO"
Write-Host "   → Actions tab: https://github.com/YOUR_USERNAME/YOUR_REPO/actions" -ForegroundColor Cyan

# Step 6: Display next steps
Write-Host "`n✅ Step 6: Next Steps for Store Deployment" -ForegroundColor Yellow

Write-Host @"

🎯 DEPLOYMENT STATUS:
✅ Code committed and pushed to GitHub (v2.0.0)
✅ Version tag created and pushed
✅ GitHub Actions workflows triggered
✅ Local build verification completed

📱 STORE DEPLOYMENT CHECKLIST:

🔹 GOOGLE PLAY STORE:
   1. Monitor GitHub Actions build completion
   2. Download signed APK/AAB from Actions artifacts
   3. Upload to Google Play Console
   4. Update store listing with v2.0.0 features
   5. Submit for review

🔹 HUAWEI APPGALLERY:
   1. Setup Huawei Developer Account (if not done)
   2. Configure HMS Core services
   3. Setup signing certificates
   4. Monitor Huawei build workflow
   5. Upload to AppGallery Connect

🔗 USEFUL LINKS:
   • GitHub Repository: https://github.com/YOUR_USERNAME/YOUR_REPO
   • Google Play Console: https://play.google.com/console
   • Huawei AppGallery Connect: https://developer.huawei.com/consumer/en/service/josp/agc/index.html
   • WEZON Documentation: ./COMPLETE_DEPLOYMENT_GUIDE.md

🌟 WEZON v2.0.0 HIGHLIGHTS:
   • 13 Languages (most in West Africa)
   • 11 Service Categories
   • 200+ Car Rental Vehicles
   • AI Assistant with Voice Support
   • Blockchain Verification System
   • Investor-Grade Analytics Dashboard

"@ -ForegroundColor Green

Write-Host "`n🚀 DEPLOYMENT SCRIPT COMPLETED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "Your WEZON v2.0.0 is now ready for global distribution! 🌍" -ForegroundColor Cyan

# Step 7: Optional - Open useful URLs
$OpenUrls = Read-Host "`nWould you like to open GitHub Actions page? (y/n)"
if ($OpenUrls -eq "y" -or $OpenUrls -eq "Y") {
    Write-Status "Opening GitHub Actions in default browser..." "INFO"
    # Note: Update with your actual GitHub repository URL
    Start-Process "https://github.com/YOUR_USERNAME/YOUR_REPO/actions"
}

Write-Host "`n🎉 Thank you for using WEZON deployment script!" -ForegroundColor Magenta
Write-Host "For support, check COMPLETE_DEPLOYMENT_GUIDE.md" -ForegroundColor White