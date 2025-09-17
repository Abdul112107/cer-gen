# 🚀 Upload to GitHub - Step by Step

## After creating your GitHub repository:

### 1. Copy the repository URL from GitHub
After creating the repo, GitHub shows you a URL like:
`https://github.com/yourusername/certificate-generator.git`

### 2. Run these commands (replace YOUR_USERNAME):

```bash
# Add your new repository
git remote add origin https://github.com/YOUR_USERNAME/certificate-generator.git

# Push your code
git push -u origin main
```

### 3. If you get authentication errors:

**Option 1 - Use Personal Access Token:**
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token with "repo" permissions
3. Use token as password when prompted

**Option 2 - Set up SSH (Advanced):**
```bash
ssh-keygen -t rsa -C "your-email@example.com"
# Follow the prompts, then add the public key to GitHub
```

### 4. Verify upload:
Visit your GitHub repository URL in browser - you should see all your files!

## 🎯 Quick Alternative - Drag & Drop Upload:

1. **Go to your GitHub repository** (after creating it)
2. **Click**: "uploading an existing file"
3. **Drag your entire project folder** into the browser
4. **Commit changes**
5. **Done!**

This is the easiest method if commands don't work!
