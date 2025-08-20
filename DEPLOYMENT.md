# Frontend Deployment Guide

This guide explains how to set up and use the CI/CD pipeline for the JobTrek frontend application.

## Prerequisites

- GitHub repository with frontend code
- EC2 instance with Node.js, npm, and PM2 installed
- SSH access to EC2 instance
- GitHub Actions enabled for the repository

## Setup Instructions

### 1. GitHub Repository Secrets

Add the following secrets to your GitHub repository (Settings > Secrets and variables > Actions):

- `EC2_HOST`: Your EC2 instance public IP or domain
- `EC2_USERNAME`: SSH username (usually `ec2-user`)
- `EC2_SSH_KEY`: Your private SSH key for EC2 access
- `EC2_PORT`: SSH port (usually `22`)

### 2. EC2 Instance Setup

#### Install required software:
```bash
# Update system
sudo yum update -y

# Install Node.js 18
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install git if not already installed
sudo yum install -y git
```

#### Clone your repository:
```bash
cd /home/ec2-user
git clone <your-frontend-repo-url> jobtrek-frontend
cd jobtrek-frontend
npm install
npm run build
```

#### Create logs directory:
```bash
mkdir -p /home/ec2-user/logs
```

#### Start the application with PM2:
```bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### 3. Nginx Configuration (Optional but Recommended)

If you want to serve your frontend through Nginx:

```bash
# Install Nginx
sudo yum install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/conf.d/frontend.conf
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # Replace with your domain

    location / {
        proxy_pass http://localhost:4173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Test and restart Nginx
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 4. Firewall Configuration

```bash
# Open HTTP and HTTPS ports
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --add-port=4173/tcp
sudo firewall-cmd --reload
```

## How It Works

### GitHub Actions Workflow

1. **Trigger**: Workflow runs on push to `main` branch or pull requests
2. **Test Job**: Runs linting and builds the project
3. **Deploy Job**: Only runs on successful push to `main` branch
4. **Deployment**: SSH into EC2, pull latest code, rebuild, and restart PM2

### Deployment Process

1. Code is pushed to `main` branch
2. GitHub Actions automatically triggers
3. Tests and builds run in GitHub's environment
4. If successful, deployment script runs on EC2
5. Latest code is pulled from repository
6. Dependencies are installed
7. Project is rebuilt
8. PM2 process is restarted
9. Health check confirms successful deployment

## Manual Deployment

If you need to deploy manually:

```bash
# SSH into your EC2 instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Run the deployment script
cd /home/ec2-user/jobtrek-frontend
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

## Monitoring and Logs

### PM2 Commands:
```bash
# View all processes
pm2 list

# View logs
pm2 logs frontend-jobtrek

# Monitor processes
pm2 monit

# Restart process
pm2 restart frontend-jobtrek

# Stop process
pm2 stop frontend-jobtrek
```

### Log Files:
- Application logs: `/home/ec2-user/logs/`
- PM2 logs: `pm2 logs frontend-jobtrek`
- Nginx logs: `/var/log/nginx/`

## Troubleshooting

### Common Issues:

1. **Build fails**: Check Node.js version and dependencies
2. **PM2 process not starting**: Check logs and ecosystem config
3. **Port conflicts**: Ensure port 4173 is available
4. **Permission issues**: Check file ownership and permissions

### Debug Commands:
```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Check PM2 version
pm2 --version

# Check process status
pm2 list

# Check logs
pm2 logs frontend-jobtrek --lines 50
```

## Security Considerations

1. **SSH Keys**: Use strong SSH keys and restrict access
2. **Firewall**: Only open necessary ports
3. **Updates**: Keep system and dependencies updated
4. **Monitoring**: Set up monitoring and alerting
5. **Backups**: Regular backups of configuration and data

## Next Steps

After setting up frontend CI/CD:
1. Test the pipeline with a small change
2. Set up backend CI/CD (separate workflow)
3. Configure monitoring and alerting
4. Set up staging environment
5. Implement blue-green deployment if needed
