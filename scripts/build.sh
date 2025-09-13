#!/bin/bash

# Set production environment variables
export NODE_ENV="production"
export VITE_APP_NAME="FieldTrek Pro"
export VITE_API_BASE_URL="https://api.jobtrekpro.com"
export VITE_GOOGLE_CLIENT_ID="27638132099-uph9r8t7qs7dnj9bu949h5lq5fao23ck.apps.googleusercontent.com"

echo "🔧 Environment variables set:"
echo "NODE_ENV: $NODE_ENV"
echo "VITE_APP_NAME: $VITE_APP_NAME"
echo "VITE_API_BASE_URL: $VITE_API_BASE_URL"
echo "VITE_GOOGLE_CLIENT_ID: $VITE_GOOGLE_CLIENT_ID"

# Clean and build
echo "🧹 Cleaning dist directory..."
rm -rf dist

echo "🔨 Building project..."
npm run build

echo "✅ Build completed successfully!"
