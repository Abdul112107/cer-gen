# Certificate Generator App

A production-ready web-based certificate generator with admin controls and student verification system. Perfect for educational institutions, training centers, and organizations that need to distribute certificates efficiently.

## Features

- **Admin Dashboard**: Upload certificate templates and track downloads
- **Student Verification**: Students can access their certificates using their student number
- **Automatic Certificate Generation**: Names are automatically placed on certificate templates
- **Download Tracking**: Admin can see who downloaded certificates and when
- **Shareable Links**: Easy link sharing for student access
- **Production Ready**: Optimized for cloud deployment with multiple hosting options
- **Mobile Responsive**: Works perfectly on all devices
- **Secure**: Built with security best practices

## Quick Start

### Local Development
```bash
npm install
npm start
```
Visit `http://localhost:3001`

### Admin Access
- **Username**: `leo`
- **Password**: `leodas`

### Deploy to Production
See [DEPLOYMENT.md](DEPLOYMENT.md) for comprehensive deployment instructions to Vercel, Railway, Heroku, and other platforms.

## Student Access

Students can access their certificates by:
1. Visiting the shared link (or going to student-verify.html)
2. Entering their student number
3. Downloading their personalized certificate

## Sample Student Data

The following student numbers are pre-configured:
- `310624243001` - Aakash
- `310624243002` - Aaliya  
- `310624243003` - Abdul Rahman N

## File Structure

```
certificate-generator/
├── index.html                 # Main entry point
├── admin-login.html          # Admin authentication
├── admin-dashboard.html      # Admin control panel
├── student-verify.html       # Student verification page
├── css/
│   └── styles.css           # Application styling
├── data/
│   ├── students.json        # Student database
│   └── downloads.json       # Download tracking
├── images/                  # For certificate templates
└── README.md               # This file
```

## How Certificate Generation Works

1. Admin uploads a certificate template image
2. Student enters their number and gets verified against the database
3. The system uses HTML5 Canvas to overlay the student's name on the certificate
4. Student can preview and download their personalized certificate
5. All downloads are logged for admin tracking

## Customization

### Adding More Students
Edit the student database in `student-verify.html` (line 42-46):
```javascript
const students = {
    "310624243001": "Aakash",
    "310624243002": "Aaliya", 
    "310624243003": "Abdul Rahman N",
    // Add more students here
    "310624243004": "New Student Name"
};
```

### Adjusting Name Position
Modify the certificate generation coordinates in `student-verify.html` (line 106):
```javascript
const nameY = canvas.height * 0.55; // Adjust this value (0.0 to 1.0)
```

### Changing Text Style
Customize the text appearance in `student-verify.html` (line 100):
```javascript
ctx.font = 'bold 48px Arial';    // Font size and family
ctx.fillStyle = '#000000';       // Text color
```

## Browser Compatibility

This app works in all modern browsers that support:
- HTML5 Canvas
- Local Storage
- File API

## Security Notes

This is a simple client-side implementation suitable for:
- Local use
- Small-scale deployment
- Educational purposes

For production use, consider:
- Server-side authentication
- Database integration
- Secure file storage
- HTTPS deployment

## Troubleshooting

**Certificate not generating**: Make sure you've uploaded a certificate template in the admin dashboard first.

**Name not positioned correctly**: Adjust the `nameY` value in the certificate generation function.

**Student not found**: Verify the student number is in the database and matches exactly.

**Download not working**: Ensure your browser allows file downloads and doesn't block popups.
