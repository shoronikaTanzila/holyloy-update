/**
 * PM2 Ecosystem Configuration
 * Optimized for production with resource limits and cluster mode
 */

module.exports = {
  apps: [{
    name: 'haloloy',
    script: './dist/index.js',
    instances: 1, // Start with 1 instance to avoid CPU overload on limited VPS
    exec_mode: 'fork', // Use fork mode instead of cluster for better stability on limited resources
    autorestart: true,
    watch: false,
    max_memory_restart: '500M', // Restart if memory exceeds 500MB
    env: {
      NODE_ENV: 'production',
      PORT: 5006
    },
    // CPU throttling - prevent single process from using 100% CPU
    max_cpu_restart: 80, // Restart if CPU usage exceeds 80% for extended period
    min_uptime: '10s', // Minimum uptime before considering app stable
    max_restarts: 10, // Maximum restarts in 1 minute
    restart_delay: 4000, // Wait 4 seconds before restarting
    
    // Logging
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    
    // Graceful shutdown
    kill_timeout: 5000,
    wait_ready: true,
    listen_timeout: 10000,
    
    // Health monitoring
    health_check_grace_period: 3000,
    
    // Advanced settings
    node_args: '--max-old-space-size=400', // Limit Node.js heap to 400MB
    instance_var: 'INSTANCE_ID'
  }]
};

