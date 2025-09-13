#!/bin/bash

# Frontend Deployment Script for JobTrek
# This script should be run on the EC2 instance

set -e  # Exit on any error

echo "🚀 Starting frontend deployment..."

# Navigate to the frontend directory
cd /home/ec2-user/jobtrek-frontend

# Pull latest changes from main branch
echo "📥 Pulling latest changes from main branch..."
git fetch origin
git reset --hard origin/main

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production

# Build the project
echo "🔨 Building the project..."
npm run build

# Restart the PM2 process
echo "🔄 Restarting PM2 process..."
pm2 restart frontend-jobtrek

# Check if the process is running
if pm2 list | grep -q "frontend-jobtrek.*online"; then
    echo "✅ Frontend deployment completed successfully!"
    echo "📊 Current PM2 status:"
    pm2 list | grep frontend-jobtrek
else
    echo "❌ Deployment failed! PM2 process is not running."
    pm2 logs frontend-jobtrek --lines 20
    exit 1
fi
