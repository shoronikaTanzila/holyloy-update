#!/bin/bash

# Optimized deployment script for Hostinger VPS
# Prevents CPU spikes during deployment

set -e  # Exit on error

echo "🚀 Starting deployment..."

# Navigate to project directory
cd ~/haloloy || exit 1

# Check if we need to pull changes
echo "📥 Checking for updates..."
git fetch origin main

# Check if there are actual changes
LOCAL=$(git rev-parse @)
REMOTE=$(git rev-parse @{u})

if [ "$LOCAL" = "$REMOTE" ]; then
    echo "✅ No changes detected, skipping git pull"
else
    echo "📥 Pulling latest changes..."
    git pull origin main
fi

# Only install if package.json or package-lock.json changed
if git diff --name-only HEAD@{1} HEAD | grep -q "package.json\|package-lock.json"; then
    echo "📦 Dependencies changed, installing..."
    npm ci --production  # Use ci for faster, reliable installs
else
    echo "✅ No dependency changes, skipping npm install"
fi

# Only build if source files changed
if git diff --name-only HEAD@{1} HEAD | grep -q "server/\|client/\|shared/"; then
    echo "🔨 Building application..."
    # Set environment to skip heavy initialization during build
    SKIP_HEAVY_INIT=true npm run build
else
    echo "✅ No source changes, skipping build"
fi

# Restart PM2 with zero-downtime
echo "🔄 Restarting application..."
pm2 reload ecosystem.config.cjs --update-env || pm2 restart ecosystem.config.cjs || pm2 restart haloloy

# Wait for health check
echo "⏳ Waiting for application to be healthy..."
sleep 5

# Check if application is responding
if curl -f http://localhost:5006/health > /dev/null 2>&1; then
    echo "✅ Deployment successful! Application is healthy."
else
    echo "⚠️  Warning: Health check failed, but deployment completed."
fi

echo "🎉 Deployment complete!"

