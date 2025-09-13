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

# Set environment variables for production build
echo "🔧 Setting production environment variables..."
export NODE_ENV="production"
export VITE_APP_NAME="FieldTrek Pro"
export VITE_API_BASE_URL="https://api.jobtrekpro.com"
export VITE_GOOGLE_CLIENT_ID="27638132099-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com"

# Verify environment variables are set
echo "🔍 Verifying environment variables:"
echo "VITE_GOOGLE_CLIENT_ID: $VITE_GOOGLE_CLIENT_ID"
echo "VITE_API_BASE_URL: $VITE_API_BASE_URL"
echo "VITE_APP_NAME: $VITE_APP_NAME"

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
