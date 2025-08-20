module.exports = {
  apps: [
    {
      name: 'frontend-jobtrek',
      script: 'npm',
      args: 'run preview',
      cwd: '/home/ec2-user/jobtrek-frontend',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 4173
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 4173
      },
      error_file: '/home/ec2-user/logs/frontend-error.log',
      out_file: '/home/ec2-user/logs/frontend-out.log',
      log_file: '/home/ec2-user/logs/frontend-combined.log',
      time: true
    }
  ]
};
