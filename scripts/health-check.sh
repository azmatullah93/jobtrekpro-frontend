#!/bin/bash

# Health Check Script for JobTrek Frontend
# This script checks if the frontend is running and responding

set -e

echo "🏥 Performing health check..."

# Check if PM2 process is running
if ! pm2 list | grep -q "frontend-jobtrek.*online"; then
    echo "❌ PM2 process is not running!"
    exit 1
fi

echo "✅ PM2 process is running"

# Get the port from PM2 environment
PORT=$(pm2 env frontend-jobtrek | grep PORT | cut -d'=' -f2 | tr -d "'")

if [ -z "$PORT" ]; then
    PORT=4173  # Default port
fi

echo "🔍 Checking frontend on port $PORT..."

# Check if the application is responding
if curl -f -s "http://localhost:$PORT" > /dev/null; then
    echo "✅ Frontend is responding on port $PORT"
else
    echo "❌ Frontend is not responding on port $PORT"
    echo "📋 PM2 logs:"
    pm2 logs frontend-jobtrek --lines 10
    exit 1
fi

# Check memory usage
MEMORY_USAGE=$(pm2 list | grep frontend-jobtrek | awk '{print $8}')
echo "💾 Memory usage: $MEMORY_USAGE"

# Check uptime
UPTIME=$(pm2 list | grep frontend-jobtrek | awk '{print $6}')
echo "⏱️  Uptime: $UPTIME"

echo "🎉 Health check completed successfully!"
