#!/bin/bash

# Build script for local development
# This script mimics what the CI/CD pipeline does

set -e

echo "🏗️  Starting local build process..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Build web assets
echo "🌐 Building web assets..."
npm run build

# Sync Capacitor
echo "🔄 Syncing Capacitor platforms..."
npx cap sync

echo "✅ Local build complete!"
echo ""
echo "📱 Next steps:"
echo "  - For iOS: npx cap open ios (requires macOS)"
echo "  - For Android: npx cap open android"
echo "  - Or use GitHub Actions for automated builds"