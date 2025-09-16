# Netlify Deployment Guide & Troubleshooting

## The Problem You're Experiencing

Your certificate generator works initially on Netlify but fails after a few minutes because:

1. **Netlify is a static hosting platform** - It doesn't run persistent Node.js servers
2. **Your Express server stops running** - Netlify only supports serverless functions
3. **Data isn't persisting** - JSON files can't be written on static hosting
4. **API calls are failing** - Backend routes become unavailable

## Solution Options

### Option 1: Quick Fix - Use Browser Storage Only (Temporary)

For immediate resolution, you can make it work entirely in the browser:

1. Include the data-manager.js file in your HTML pages:
```html
<script src="js/data-manager.js"></script>
```

2. Replace all API calls in your existing JavaScript with:
```javascript
// Instead of fetch('/api/events')
const events = await window.dataManager.getEvents();

// Instead of fetch('/api/events', {method: 'POST', ...})
await window.dataManager.saveEvents(eventsData);
```

**Pros:** Works immediately on Netlify
**Cons:** Data is lost when browser cache is cleared

### Option 2: Firebase Integration (Recommended)

1. **Set up Firebase:**
   - Go to https://console.firebase.google.com/
   - Create a new project
   - Enable Realtime Database
   - Get your config keys

2. **Add Firebase to your HTML pages:**
```html
<!-- Add these scripts before closing </body> tag -->
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-database-compat.js"></script>
<script src="js/data-manager.js"></script>
<script src="js/firebase-config.js"></script>
```

3. **Update firebase-config.js with your credentials:**
```javascript
const firebaseConfig = {
    apiKey: "your-actual-api-key",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};
```

4. **Use the Firebase data manager:**
```javascript
// Replace existing API calls with:
const events = await window.firebaseDataManager.getEvents();
await window.firebaseDataManager.saveEvents(eventsData);
```

### Option 3: Move to a Server Hosting Platform

If you need full backend functionality, consider these alternatives:
- **Vercel** (supports Node.js serverless functions)
- **Railway** (supports full Node.js applications)
- **Heroku** (free tier available)
- **DigitalOcean App Platform**

## Files You Need to Update

### 1. Update HTML Files
Add data manager scripts to all your HTML pages:

```html
<!-- Add before closing </body> tag -->
<script src="js/data-manager.js"></script>
<!-- If using Firebase: -->
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-database-compat.js"></script>
<script src="js/firebase-config.js"></script>
```

### 2. Update JavaScript Code
Replace API calls in your existing JS files:

```javascript
// OLD WAY (won't work on Netlify):
fetch('/api/events')
  .then(response => response.json())
  .then(data => console.log(data));

// NEW WAY:
window.dataManager.getEvents()
  .then(data => console.log(data));

// Or with Firebase:
window.firebaseDataManager.getEvents()
  .then(data => console.log(data));
```

## Testing Your Deployment

1. **Local Testing:**
   - Your current setup works locally
   - Use `npm start` to test the Express server

2. **Netlify Testing:**
   - Deploy with the new data manager
   - Check browser console for errors
   - Test data persistence across page reloads

3. **Firebase Testing:**
   - Check Firebase console to see if data is saving
   - Test with multiple browsers/devices

## Common Issues and Solutions

### Issue: "Cannot read properties of undefined"
**Solution:** Make sure data-manager.js is loaded before other scripts

### Issue: Data disappearing after reload
**Solution:** Switch to Firebase option for persistent storage

### Issue: Functions not deploying
**Solution:** Check netlify.toml configuration and function syntax

### Issue: CORS errors
**Solution:** The data manager handles CORS automatically

## Immediate Steps for Your Current Issue

1. **Add the data manager script to your main pages:**
   ```html
   <script src="js/data-manager.js"></script>
   ```

2. **Update your existing JavaScript to use the data manager:**
   - Find all `fetch('/api/...')` calls
   - Replace with `window.dataManager.methodName()`

3. **Deploy to Netlify:**
   - Your site should work immediately
   - Data will persist in browser storage

4. **For permanent solution, set up Firebase:**
   - Follow the Firebase integration steps above
   - This will give you persistent data storage

## Need Help?

If you're still having issues, please provide:
1. Browser console errors
2. Netlify function logs
3. Specific pages that aren't working

The data manager approach will solve your immediate problem and get your site working reliably on Netlify.
