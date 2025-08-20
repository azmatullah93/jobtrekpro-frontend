#!/bin/bash

# EC2 Setup Script for JobTrek Frontend
# Run this script on your EC2 instance to prepare it for CI/CD

set -e

echo "🚀 Setting up EC2 instance for JobTrek Frontend CI/CD..."

# Update system
echo "📦 Updating system packages..."
sudo yum update -y

# Install Node.js 18
echo "📥 Installing Node.js 18..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
    sudo yum install -y nodejs
else
    echo "✅ Node.js is already installed: $(node --version)"
fi

# Install PM2 globally
echo "📥 Installing PM2..."
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
else
    echo "✅ PM2 is already installed: $(pm2 --version)"
fi

# Install git if not already installed
echo "📥 Installing git..."
if ! command -v git &> /dev/null; then
    sudo yum install -y git
else
    echo "✅ Git is already installed: $(git --version)"
fi

# Install curl if not already installed
echo "📥 Installing curl..."
if ! command -v curl &> /dev/null; then
    sudo yum install -y curl
else
    echo "✅ Curl is already installed: $(curl --version | head -n1)"
fi

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p /home/ec2-user/logs

# Set proper permissions
echo "🔐 Setting permissions..."
chmod +x /home/ec2-user/jobtrek-frontend/scripts/*.sh

# Check if repository exists
if [ ! -d "/home/ec2-user/jobtrek-frontend" ]; then
    echo "⚠️  Repository not found. Please clone your repository first:"
    echo "   cd /home/ec2-user"
    echo "   git clone <your-repo-url> jobtrek-frontend"
    echo "   cd jobtrek-frontend"
    echo "   npm install"
    echo "   npm run build"
else
    echo "✅ Repository found at /home/ec2-user/jobtrek-frontend"
    
    # Install dependencies if package.json exists
    if [ -f "/home/ec2-user/jobtrek-frontend/package.json" ]; then
        echo "📦 Installing dependencies..."
        cd /home/ec2-user/jobtrek-frontend
        npm install
        
        echo "🔨 Building project..."
        npm run build
    fi
fi

# Configure PM2 startup
echo "⚙️  Configuring PM2 startup..."
pm2 startup

echo ""
echo "🎉 EC2 setup completed!"
echo ""
echo "Next steps:"
echo "1. Clone your repository: git clone <your-repo-url> jobtrek-frontend"
echo "2. Start the application: pm2 start ecosystem.config.js --env production"
echo "3. Save PM2 configuration: pm2 save"
echo "4. Test the deployment script: ./scripts/deploy.sh"
echo ""
echo "Make sure to add your GitHub repository secrets for the CI/CD pipeline to work!"
