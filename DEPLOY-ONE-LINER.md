# CPU-Safe Deployment - One-Liner Commands

## Quick Deploy (Paste this in Hostinger Terminal)

```bash
cd ~/haloloy && git pull origin main && SKIP_HEAVY_INIT=true npm run build && pm2 reload haloloy --update-env && pm2 save && echo "✅ Deployed!" && pm2 status
```

## Safer Deploy (Checks for changes first)

```bash
cd ~/haloloy && git fetch origin main && LOCAL=$(git rev-parse @) && REMOTE=$(git rev-parse @{u}) && if [ "$LOCAL" != "$REMOTE" ]; then git pull origin main && SKIP_HEAVY_INIT=true npm run build && pm2 reload haloloy --update-env && pm2 save && echo "✅ Deployed!"; else echo "✅ No changes to deploy"; fi && pm2 status
```

## Ultra-Safe Deploy (With CPU check and delays)

```bash
cd ~/haloloy && echo "📥 Checking updates..." && git fetch origin main && LOCAL=$(git rev-parse @) && REMOTE=$(git rev-parse @{u}) && if [ "$LOCAL" != "$REMOTE" ]; then echo "📥 Pulling..." && git pull origin main && sleep 2 && echo "🔨 Building..." && nice -n 19 SKIP_HEAVY_INIT=true npm run build && sleep 5 && echo "🔄 Reloading..." && pm2 reload haloloy --update-env || pm2 restart haloloy && pm2 save && sleep 5 && curl -f http://localhost:5006/health && echo "✅ Deployed!"; else echo "✅ No changes"; fi && pm2 status
```

## Using the Safe Deployment Script

1. **Make script executable (one-time setup):**
```bash
cd ~/haloloy && chmod +x deploy-safe.sh
```

2. **Run the safe deployment script:**
```bash
cd ~/haloloy && ./deploy-safe.sh
```

## What Makes These CPU-Safe?

1. **`SKIP_HEAVY_INIT=true`** - Skips heavy initialization during build
2. **`nice -n 19`** - Runs build with lowest CPU priority
3. **`pm2 reload`** - Zero-downtime reload (more CPU-friendly than restart)
4. **`sleep` delays** - Gives CPU time to settle between operations
5. **Checks for changes** - Only builds if source files changed
6. **Health check** - Verifies app is working after deployment

## Notes

- The one-liners are designed to be pasted directly into terminal
- They check for changes before building (saves CPU)
- Use `pm2 reload` instead of `restart` (less CPU intensive)
- All builds skip heavy initialization to reduce CPU usage

