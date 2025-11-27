#!/bin/bash

# CPU-Safe Deployment Script for Hostinger VPS
# Prevents CPU spikes during deployment

set -e  # Exit on error

echo "🚀 Starting CPU-safe deployment..."

# Navigate to project directory
cd ~/haloloy || exit 1

# Function to check CPU usage
check_cpu() {
    local cpu_usage=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
    echo "📊 Current CPU usage: ${cpu_usage}%"
    if (( $(echo "$cpu_usage > 80" | bc -l) )); then
        echo "⚠️  CPU usage is high (${cpu_usage}%), waiting 10 seconds..."
        sleep 10
    fi
}

# Check CPU before starting
check_cpu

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
    check_cpu
fi

# Only install if package.json or package-lock.json changed
if git diff --name-only HEAD@{1} HEAD 2>/dev/null | grep -q "package.json\|package-lock.json"; then
    echo "📦 Dependencies changed, installing..."
    # Use nice to reduce CPU priority
    nice -n 19 npm ci --production
    check_cpu
else
    echo "✅ No dependency changes, skipping npm install"
fi

# Only build if source files changed
if git diff --name-only HEAD@{1} HEAD 2>/dev/null | grep -q "server/\|client/\|shared/"; then
    echo "🔨 Building application (CPU-friendly mode)..."
    # Set environment to skip heavy initialization during build
    # Use nice to reduce CPU priority
    # Limit Node.js to use less CPU during build
    export NODE_OPTIONS="--max-old-space-size=400"
    nice -n 19 SKIP_HEAVY_INIT=true npm run build
    check_cpu
else
    echo "✅ No source changes, skipping build"
fi

# Wait a moment for CPU to settle
echo "⏳ Waiting for CPU to settle..."
sleep 5
check_cpu

# Restart PM2 with zero-downtime (reload is more CPU-friendly than restart)
echo "🔄 Reloading application (zero-downtime)..."
if pm2 list | grep -q "haloloy"; then
    # Use reload instead of restart - more CPU-friendly
    pm2 reload haloloy --update-env || pm2 restart haloloy
else
    pm2 start ecosystem.config.cjs
fi

# Save PM2 configuration
pm2 save

# Wait for health check
echo "⏳ Waiting for application to be healthy..."
sleep 10
check_cpu

# Check if application is responding
if curl -f http://localhost:5006/health > /dev/null 2>&1; then
    echo "✅ Deployment successful! Application is healthy."
    pm2 status
    echo "📊 Final CPU check:"
    check_cpu
else
    echo "⚠️  Warning: Health check failed, but deployment completed."
    echo "📊 Check logs: pm2 logs haloloy --lines 30"
fi

echo "🎉 Deployment complete!"

