# Deployment Guide - Fixing 502 Bad Gateway & CPU Issues

## Problem Summary
- **502 Bad Gateway errors** occur intermittently, especially after registrations or point transfers
- **CPU usage at 100%** on Hostinger VPS
- **Root cause**: CPU-intensive background reward processing overwhelming the server

## Solutions Implemented

### 1. PM2 Configuration (`ecosystem.config.cjs`)
- Added resource limits (500MB memory, 80% CPU)
- Configured graceful restarts
- Added health monitoring

### 2. Optimized Deployment Script (`deploy.sh`)
- Only runs `npm install` if dependencies changed
- Only runs `npm run build` if source files changed
- Uses `npm ci` for faster, reliable installs
- Zero-downtime PM2 reload

### 3. Background Task Queue (`server/services/BackgroundTaskQueue.ts`)
- Throttles CPU-intensive reward processing
- Processes rewards in batches of 10 (reduced from 50)
- Adds 200ms delays between batches
- Limits concurrent tasks to 2

### 4. Nginx Configuration (`nginx/nginx-production.conf`)
- Increased timeouts for long-running operations (5 minutes)
- Added retry logic for 502 errors
- Better proxy buffering settings

## Deployment Steps

### Initial Setup (One-time)

1. **Install PM2 globally** (if not already installed):
```bash
npm install -g pm2
```

2. **Create logs directory**:
```bash
mkdir -p ~/haloloy/logs
```

3. **Make deployment script executable**:
```bash
chmod +x ~/haloloy/deploy.sh
```

4. **Start application with PM2**:
```bash
cd ~/haloloy
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup  # Follow instructions to enable auto-start on reboot
```

### Regular Deployment

**Option 1: Use the optimized deployment script** (Recommended):
```bash
cd ~/haloloy && ./deploy.sh
```

**Option 2: Manual deployment** (if script doesn't work):
```bash
cd ~/haloloy
git pull origin main

# Only if package.json changed
npm ci --production

# Only if source files changed
SKIP_HEAVY_INIT=true npm run build

# Restart with PM2
pm2 reload haloloy --update-env
```

### Update Nginx Configuration

1. **Copy the new nginx config**:
```bash
sudo cp ~/haloloy/nginx/nginx-production.conf /etc/nginx/sites-available/holyloy
```

2. **Test nginx configuration**:
```bash
sudo nginx -t
```

3. **Reload nginx**:
```bash
sudo systemctl reload nginx
```

## Monitoring

### Check PM2 Status
```bash
pm2 status
pm2 logs haloloy
pm2 monit  # Real-time monitoring
```

### Check Application Health
```bash
curl http://localhost:5006/health
```

### Check CPU Usage
```bash
htop
# or
top
```

### Check Nginx Status
```bash
sudo systemctl status nginx
sudo tail -f /var/log/nginx/error.log
```

## Environment Variables

Add to your `.env` file or PM2 ecosystem config:

```env
# Skip heavy initialization during deployment
SKIP_HEAVY_INIT=true

# Disable reward processing during maintenance (optional)
DISABLE_REWARD_PROCESSING=false

# Node.js memory limit (handled by PM2 config)
NODE_OPTIONS=--max-old-space-size=400
```

## Troubleshooting

### If 502 errors persist:

1. **Check if application is running**:
```bash
pm2 status
```

2. **Check application logs**:
```bash
pm2 logs haloloy --lines 100
```

3. **Check if port is in use**:
```bash
netstat -tulpn | grep 5006
```

4. **Restart application**:
```bash
pm2 restart haloloy
```

5. **Check CPU usage**:
```bash
top -p $(pgrep -f "node.*dist/index.js")
```

### If CPU is still high:

1. **Reduce batch size further** in `BackgroundTaskQueue.ts`:
   - Change `batchSize` from 10 to 5
   - Increase `delayBetweenBatches` from 200ms to 500ms

2. **Reduce max concurrent tasks** in `BackgroundTaskQueue.ts`:
   - Change `maxConcurrent` from 2 to 1

3. **Upgrade VPS** (if budget allows):
   - More CPU cores
   - More RAM
   - Remove CPU limitations

## Performance Tuning

### Adjust Background Task Queue Settings

Edit `server/services/BackgroundTaskQueue.ts`:

```typescript
private maxConcurrent = 1; // Reduce from 2 to 1
private batchSize = 5; // Reduce from 10 to 5
private delayBetweenBatches = 500; // Increase from 100ms to 500ms
```

### Adjust PM2 Settings

Edit `ecosystem.config.cjs`:

```javascript
max_memory_restart: '300M', // Reduce from 500M
max_cpu_restart: 70, // Reduce from 80
```

## Expected Results

After implementing these changes:
- ✅ CPU usage should stay below 80% under normal load
- ✅ 502 errors should be eliminated
- ✅ Background reward processing will be throttled
- ✅ Deployment will be faster (skips unnecessary builds)
- ✅ Application will auto-restart if CPU/memory limits exceeded

## Support

If issues persist:
1. Check PM2 logs: `pm2 logs haloloy`
2. Check nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. Monitor CPU: `htop` or `top`
4. Check application health: `curl http://localhost:5006/health`

