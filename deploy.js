#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Certificate Generator - Deployment Setup');
console.log('==========================================\n');

// Check if Node.js version is compatible
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.split('.')[0].substr(1));

if (majorVersion < 18) {
    console.log('❌ Node.js 18 or higher is required');
    console.log(`   Current version: ${nodeVersion}`);
    console.log('   Please update Node.js: https://nodejs.org\n');
    process.exit(1);
}

console.log('✅ Node.js version check passed');

// Check if all required files exist
const requiredFiles = [
    'package.json',
    'server.js',
    'index.html',
    'admin-login.html',
    'admin-dashboard-new.html',
    'student-verify-new.html',
    '.env',
    'vercel.json',
    'Dockerfile',
    'DEPLOYMENT.md'
];

console.log('📋 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
    if (fs.existsSync(path.join(__dirname, file))) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file} - Missing!`);
        allFilesExist = false;
    }
});

if (!allFilesExist) {
    console.log('\n❌ Some required files are missing. Please ensure all files are present.');
    process.exit(1);
}

// Create data directory if it doesn't exist
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('📁 Created data directory');
}

// Check if dependencies are installed
console.log('\n📦 Checking dependencies...');
if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
    console.log('❌ Dependencies not installed');
    console.log('   Run: npm install');
} else {
    console.log('✅ Dependencies are installed');
}

console.log('\n🌟 Deployment Options:');
console.log('======================');
console.log('1. Vercel (Recommended): vercel --prod');
console.log('2. Railway: Connect GitHub repo at railway.app');
console.log('3. Heroku: git push heroku main');
console.log('4. Netlify: Drag and drop project folder');
console.log('5. Docker: docker build -t cert-generator .');

console.log('\n📚 For detailed instructions, see DEPLOYMENT.md');

console.log('\n🔐 Admin Credentials:');
console.log('Username: leo');
console.log('Password: leodas');

console.log('\n🎉 Your Certificate Generator is ready for deployment!');
console.log('💡 Test locally first: npm start');
