#!/bin/bash

# VPS Deployment Script for Certificate Generator
echo "🚀 Deploying Certificate Generator..."

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js and npm
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Clone or update your repository
# git clone https://github.com/yourusername/certificate-generator.git
# cd certificate-generator

# Install dependencies
npm install

# Create data directory
mkdir -p data

# Set environment variables
export NODE_ENV=production
export PORT=3000
export ADMIN_USERNAME=leo
export ADMIN_PASSWORD=leodas

# Start application with PM2
pm2 start server.js --name "certificate-generator"
pm2 startup
pm2 save

# Setup Nginx reverse proxy (optional)
sudo apt install nginx -y

# Configure firewall
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3000

echo "✅ Deployment complete!"
echo "Your app is running on port 3000"
