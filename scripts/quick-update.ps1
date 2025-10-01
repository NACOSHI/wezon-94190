#!/usr/bin/env pwsh

# WEZON - Quick GitHub Update Script
# For fast updates and commits to GitHub

param(
    [string]$Message = "Update WEZON features and improvements",
    [switch]$Tag,
    [string]$TagVersion = "",
    [switch]$Push = $true
)

Write-Host "🔄 WEZON - Quick GitHub Update" -ForegroundColor Green
Write-Host "=============================" -ForegroundColor Cyan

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

try {
    # Check git status
    $GitStatus = git status --porcelain
    if ($GitStatus) {
        Write-Status "Found changes to commit:" "INFO"
        git status --short
        
        # Add all changes
        git add .
        Write-Status "Added all changes to staging" "SUCCESS"
        
        # Commit with provided or default message
        git commit -m $Message
        Write-Status "Committed changes: $Message" "SUCCESS"
        
        if ($Push) {
            # Push to main branch
            git push origin main
            Write-Status "Pushed to main branch" "SUCCESS"
        }
        
        # Create tag if requested
        if ($Tag -and $TagVersion) {
            $TagExists = git tag -l $TagVersion
            if (-not $TagExists) {
                git tag -a $TagVersion -m "WEZON $TagVersion Release"
                if ($Push) {
                    git push origin $TagVersion
                    Write-Status "Created and pushed tag: $TagVersion" "SUCCESS"
                }
            } else {
                Write-Status "Tag $TagVersion already exists" "WARNING"
            }
        }
        
    } else {
        Write-Status "No changes to commit" "INFO"
    }
    
    Write-Status "GitHub update completed successfully!" "SUCCESS"
    
} catch {
    Write-Status "Error during GitHub update: $_" "ERROR"
    exit 1
}

# Display current status
Write-Host "`n📊 Current Repository Status:" -ForegroundColor Yellow
git log --oneline -5
Write-Host "`n✅ Update completed!" -ForegroundColor Green