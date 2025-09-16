# Deployment Guide - Certificate Generator

This guide will help you deploy the Student Certificate Generator to various hosting platforms. The application has been optimized for production deployment and should work seamlessly on most platforms.

## Quick Start

1. **Test locally first:**
   ```bash
   npm install
   npm start
   ```
   Visit `http://localhost:3001` to ensure everything works.

2. **Admin Credentials:**
   - Username: `leo`
   - Password: `leodas`

## Deployment Options

### 1. Vercel (Recommended - FREE)

Vercel is perfect for this application and offers excellent performance.

**Steps:**
1. Sign up at [vercel.com](https://vercel.com)
2. Install Vercel CLI: `npm i -g vercel`
3. In your project directory: `vercel`
4. Follow the prompts
5. Your app will be deployed instantly!

**Features:**
- Free tier available
- Automatic HTTPS
- Global CDN
- Easy custom domain setup

### 2. Railway (Recommended - FREE TIER)

Railway offers a generous free tier and is great for Node.js apps.

**Steps:**
1. Sign up at [railway.app](https://railway.app)
2. Connect your GitHub repository
3. Deploy automatically
4. Railway will detect the configuration from `railway.toml`

**Features:**
- Free tier: $5 worth of usage monthly
- Automatic builds
- Environment variable management
- Easy database integration

### 3. Heroku

**Steps:**
1. Sign up at [heroku.com](https://heroku.com)
2. Install Heroku CLI
3. Login: `heroku login`
4. Create app: `heroku create your-app-name`
5. Deploy: `git push heroku main`

**Note:** Heroku no longer has a free tier, but offers affordable hosting.

### 4. Render

**Steps:**
1. Sign up at [render.com](https://render.com)
2. Connect your GitHub repository
3. Choose "Web Service"
4. Render will auto-detect the build settings
5. Deploy

**Features:**
- Free tier available
- Automatic SSL
- Custom domains

### 5. Netlify (Static + Functions)

**Steps:**
1. Sign up at [netlify.com](https://netlify.com)
2. Drag and drop your project folder
3. Or connect via GitHub for automatic deployments
4. Configuration is in `netlify.toml`

### 6. Docker Deployment

For VPS or cloud servers with Docker:

```bash
# Build the image
docker build -t certificate-generator .

# Run the container
docker run -p 3001:3001 -d certificate-generator

# Or use Docker Compose
docker-compose up -d
```

## Environment Variables

When deploying, set these environment variables on your platform:

- `NODE_ENV=production`
- `PORT=` (usually auto-detected by hosting platforms)
- `ADMIN_USERNAME=leo` (or your preferred admin username)
- `ADMIN_PASSWORD=leodas` (or your preferred admin password)

## Important Notes

### Data Persistence
- The app uses file-based storage (`data/` folder)
- Data will persist between deployments on most platforms
- For maximum reliability, consider upgrading to a database solution

### File Upload Limits
- Current limit: 50MB per request
- Suitable for certificate images and documents
- Adjust in `server.js` if needed

### Security Features
- CORS protection
- Security headers
- Input validation
- Rate limiting ready (configure in production)

## Testing Your Deployment

After deployment, test these endpoints:

1. **Main app:** `https://your-domain.com/`
2. **Admin login:** `https://your-domain.com/admin`
3. **Health check:** `https://your-domain.com/health`
4. **API test:** `https://your-domain.com/api/events`

## Troubleshooting

### Common Issues:

1. **"Module not found" errors:**
   - Ensure all dependencies are in `package.json`
   - Run `npm install` locally to test

2. **File system errors:**
   - The app automatically creates required directories
   - Check hosting platform file permissions

3. **API not working:**
   - Verify the `/api/*` routes are properly configured
   - Check platform-specific routing rules

4. **Static files not loading:**
   - Ensure static file serving is enabled
   - Check cache headers and CDN settings

### Performance Tips:

1. **Enable caching:** Static files are cached for 1 day in production
2. **Use CDN:** Most platforms provide automatic CDN
3. **Monitor usage:** Check your hosting platform's analytics

## Platform-Specific Notes

### Vercel
- Perfect for this app type
- Serverless functions handle the backend
- Excellent performance worldwide

### Railway
- Great for full-stack apps
- Easy database integration for future upgrades
- Generous free tier

### Heroku
- Reliable but paid
- Easy add-ons for databases
- Good for production apps

## Support

If you encounter issues:

1. Check the platform's documentation
2. Verify environment variables are set correctly
3. Test locally first with `npm start`
4. Check browser console and network tabs for errors

## Next Steps

Once deployed successfully:

1. **Custom Domain:** Most platforms offer easy custom domain setup
2. **SSL Certificate:** Usually automatic on modern platforms  
3. **Monitoring:** Set up uptime monitoring
4. **Database:** Consider upgrading to a proper database for production use
5. **Backups:** Set up regular data backups

## Security Checklist

- ✅ Environment variables for sensitive data
- ✅ HTTPS enabled (automatic on most platforms)
- ✅ Security headers configured
- ✅ CORS protection enabled
- ✅ Input validation in place
- 🔄 Consider adding rate limiting for production
- 🔄 Regular security updates for dependencies

Your Certificate Generator is now ready for production use! 🚀
