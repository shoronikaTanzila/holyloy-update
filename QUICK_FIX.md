# Quick Fix Guide - 502 Bad Gateway & CPU 100%

## Root Cause
✅ **CPU at 100%** is causing the 502 errors. When CPU is maxed out, your Node.js app can't respond to requests.

## Immediate Fix (Run These Commands)

### 1. Install PM2 (if not installed)
```bash
npm install -g pm2
```

### 2. Create logs directory
```bash
mkdir -p ~/haloloy/logs
```

### 3. Make deployment script executable
```bash
chmod +x ~/haloloy/deploy.sh
```

### 4. Deploy with optimized script
```bash
cd ~/haloloy && ./deploy.sh
```

**OR use the old command but with PM2:**
```bash
cd ~/haloloy && git pull origin main && npm install && SKIP_HEAVY_INIT=true npm run build && pm2 restart haloloy
```

### 5. Start/Manage with PM2
```bash
# Start application
pm2 start ecosystem.config.cjs

# Save PM2 configuration
pm2 save

# Enable auto-start on reboot
pm2 startup  # Follow the instructions shown

# Check status
pm2 status

# View logs
pm2 logs haloloy

# Monitor in real-time
pm2 monit
```

## What Was Fixed

1. ✅ **Background Task Queue** - Throttles reward processing (10 at a time, 200ms delays)
2. ✅ **PM2 Configuration** - Limits memory (500MB) and CPU (80%)
3. ✅ **Optimized Deployment** - Skips unnecessary builds/installs
4. ✅ **Nginx Timeouts** - Increased to 5 minutes for long operations

## Monitor CPU Usage

```bash
# Check CPU
htop

# Check if app is responding
curl http://localhost:5006/health

# Check PM2 status
pm2 status
```

## If Still Having Issues

1. **Reduce batch size** in `server/services/BackgroundTaskQueue.ts`:
   - Change `batchSize: 10` to `batchSize: 5`
   - Change `delayBetweenBatches: 200` to `delayBetweenBatches: 500`

2. **Check logs**:
   ```bash
   pm2 logs haloloy --lines 50
   ```

3. **Restart everything**:
   ```bash
   pm2 restart haloloy
   sudo systemctl restart nginx
   ```

## Expected Results
- CPU should stay below 80%
- No more 502 errors
- Background processing is throttled
- Faster deployments

