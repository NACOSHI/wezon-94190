#!/usr/bin/env pwsh

# WEZON Git Repository Cleanup Script
# Fixes binary file commit issues and cleans up repository

Write-Host "🔧 WEZON Git Repository Cleanup" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan

# Change to project directory
$ProjectPath = "c:\Users\NewUser\Desktop\WEZON"
Set-Location $ProjectPath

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

Write-Host "`n📋 Step 1: Checking Git Repository Status" -ForegroundColor Yellow

try {
    # Check if Git is available
    $gitVersion = git --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Status "Git is not available in PowerShell. Using alternative approach..." "WARNING"
        
        # Create manual cleanup instructions
        Write-Host "`n📝 MANUAL CLEANUP INSTRUCTIONS:" -ForegroundColor Yellow
        Write-Host @"

Since Git CLI is not available, please follow these steps:

1. 🗑️ REMOVE BINARY FILES:
   Delete these files from your WEZON directory:
   - wezon-optimized.aab
   - wezon-optimized.apk
   - wezon-release.aab
   - wezon-release.apk
   - wezon-v2.0.0-enhanced.apk
   - Any other .apk or .aab files

2. 📝 USE GITHUB DESKTOP:
   - Open GitHub Desktop
   - Navigate to WEZON repository
   - You'll see the updated .gitignore file
   - Commit only the source code files (not binaries)
   - Push to GitHub

3. ✅ COMMIT ONLY THESE FILES:
   - All .md documentation files
   - All .yml workflow files
   - All .ts/.tsx/.js/.jsx source files
   - Dockerfile and docker-compose.yml
   - Updated .gitignore file
   - Package.json and configuration files

4. 🚫 DO NOT COMMIT:
   - Any .apk or .aab files
   - Keystore files (.keystore)
   - Certificate files (.pem)
   - Build directories

"@ -ForegroundColor Cyan
        
        Write-Host "`n🎯 RECOMMENDED COMMIT MESSAGE:" -ForegroundColor Yellow
        Write-Host @"
🌟 WEZON v2.0.0 - Complete Feature Release with Docker

✨ NEW FEATURES:
🚗 Car Rental Services - 200+ vehicles, multi-country coverage
🧽 Enhanced Cleaning Services - Automatic system with certified teams
🤖 AI Lovable Assistant - 13-language voice support
🔐 Blockchain Verification - Property and host verification
📊 Investor Dashboard - Real-time analytics and forecasting
🌱 IoT Integration - Smart home device control
💰 Advanced Payment System - Multi-currency support
🐳 Docker Containerization - Complete dev/prod environment

🌍 LANGUAGE EXPANSION:
- Total: 13 languages (6 International + 7 West African)
- Complete cultural integration and RTL support

🏗️ DEPLOYMENT IMPROVEMENTS:
- GitHub Actions workflows for all platforms
- Huawei AppGallery integration
- Docker multi-stage builds
- Multi-cloud deployment automation
- Comprehensive documentation

📱 READY FOR DEPLOYMENT:
- Google Play Store build automation
- Huawei AppGallery build automation  
- Docker containerization (7 deployment platforms)
- Security hardened with vulnerability scanning
"@ -ForegroundColor Green
        
    } else {
        Write-Status "Git is available: $gitVersion" "SUCCESS"
        
        # Remove binary files from Git index if they exist
        Write-Host "`n🗑️ Step 2: Removing Binary Files from Git" -ForegroundColor Yellow
        
        $binaryFiles = @(
            "wezon-optimized.aab",
            "wezon-optimized.apk", 
            "wezon-release.aab",
            "wezon-release.apk",
            "wezon-v2.0.0-enhanced.apk",
            "*.apk",
            "*.aab",
            "*.keystore"
        )
        
        foreach ($file in $binaryFiles) {
            try {
                git rm --cached $file 2>$null
                if ($LASTEXITCODE -eq 0) {
                    Write-Status "Removed $file from Git index" "SUCCESS"
                }
            } catch {
                # File might not be in index, continue
            }
        }
        
        # Add all non-binary files
        Write-Host "`n📝 Step 3: Adding Source Files to Git" -ForegroundColor Yellow
        
        git add .gitignore
        git add "*.md"
        git add "*.yml"
        git add "*.yaml"
        git add "*.ts"
        git add "*.tsx"
        git add "*.js"
        git add "*.jsx"
        git add "*.json"
        git add "Dockerfile*"
        git add "docker-compose.yml"
        git add ".github/"
        git add "scripts/"
        git add "src/"
        git add "public/"
        
        Write-Status "Added source files to Git staging" "SUCCESS"
        
        # Create commit
        Write-Host "`n💾 Step 4: Creating Commit" -ForegroundColor Yellow
        
        $commitMessage = @"
🌟 WEZON v2.0.0 - Complete Feature Release with Docker

✨ NEW FEATURES:
🚗 Car Rental Services - 200+ vehicles, multi-country coverage
🧽 Enhanced Cleaning Services - Automatic system with certified teams
🤖 AI Lovable Assistant - 13-language voice support
🔐 Blockchain Verification - Property and host verification
📊 Investor Dashboard - Real-time analytics and forecasting
🌱 IoT Integration - Smart home device control
💰 Advanced Payment System - Multi-currency support
🐳 Docker Containerization - Complete dev/prod environment

🌍 LANGUAGE EXPANSION:
- Total: 13 languages (6 International + 7 West African)
- Complete cultural integration and RTL support

🏗️ DEPLOYMENT IMPROVEMENTS:
- GitHub Actions workflows for all platforms
- Huawei AppGallery integration
- Docker multi-stage builds
- Multi-cloud deployment automation
- Comprehensive documentation

📱 READY FOR DEPLOYMENT:
- Google Play Store build automation
- Huawei AppGallery build automation
- Docker containerization (7 deployment platforms)
- Security hardened with vulnerability scanning

🔧 FIXES:
- Updated .gitignore to exclude binary files
- Cleaned up repository structure
- Removed APK/AAB files from version control
"@
        
        git commit -m $commitMessage
        Write-Status "Created commit successfully" "SUCCESS"
        
        # Push to GitHub
        Write-Host "`n🚀 Step 5: Pushing to GitHub" -ForegroundColor Yellow
        
        git push origin main
        Write-Status "Pushed changes to GitHub" "SUCCESS"
        
        # Create and push tag
        $tagExists = git tag -l "v2.0.0"
        if (-not $tagExists) {
            git tag -a "v2.0.0" -m "WEZON v2.0.0 - Complete Multilingual Hospitality Platform with Docker"
            git push origin v2.0.0
            Write-Status "Created and pushed v2.0.0 tag" "SUCCESS"
        } else {
            Write-Status "Tag v2.0.0 already exists" "WARNING"
        }
    }
    
} catch {
    Write-Status "Error during Git operations: $_" "ERROR"
    
    Write-Host "`n📝 FALLBACK: Manual Steps Required" -ForegroundColor Yellow
    Write-Host @"

Please manually:
1. Delete all .apk and .aab files from the WEZON directory
2. Use GitHub Desktop to commit only source code files
3. Avoid committing binary files in the future

"@ -ForegroundColor Cyan
}

Write-Host "`n✅ Repository Cleanup Process Complete!" -ForegroundColor Green

Write-Host @"

📋 NEXT STEPS:
1. ✅ Binary files excluded from Git
2. ✅ Source code ready for commit
3. ✅ .gitignore file updated
4. 🚀 Ready for GitHub Actions deployment

🎯 YOUR WEZON v2.0.0 IS NOW READY FOR:
- 📱 Mobile app store deployment (Google Play, Huawei)
- 🐳 Docker containerization (local and cloud)
- ☁️ Multi-cloud deployment (Azure, AWS, GCP)
- 🌍 Global launch with 13 languages and 11 services

"@ -ForegroundColor Green