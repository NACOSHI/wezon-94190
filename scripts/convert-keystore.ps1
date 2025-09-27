#!/bin/bash

# Quick setup script for converting keystore to base64 on Windows
# Run this in PowerShell to get your Android keystore ready for GitHub secrets

Write-Host "🔧 Converting Android Keystore to Base64..." -ForegroundColor Green

$keystorePath = "android\app\wezon-release-key.keystore"

if (Test-Path $keystorePath) {
    $base64String = [Convert]::ToBase64String([IO.File]::ReadAllBytes($keystorePath))
    $base64String | Set-Clipboard
    
    Write-Host "✅ Keystore converted to base64 and copied to clipboard!" -ForegroundColor Green
    Write-Host "📋 Paste this value as ANDROID_KEYSTORE_BASE64 secret in GitHub" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "🔑 Your current Android signing values:" -ForegroundColor Cyan
    Write-Host "ANDROID_KEYSTORE_PASSWORD: 1234567" -ForegroundColor White
    Write-Host "ANDROID_KEY_ALIAS: wezon" -ForegroundColor White  
    Write-Host "ANDROID_KEY_PASSWORD: 1234567" -ForegroundColor White
} else {
    Write-Host "❌ Keystore not found at: $keystorePath" -ForegroundColor Red
    Write-Host "Please ensure the keystore exists before running this script." -ForegroundColor Yellow
}