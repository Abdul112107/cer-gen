const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory storage for local development
let memoryStorage = {
    events: { events: {} },
    students: {},
    downloads: { downloads: [] },
    teacherStudentDetails: { teachers: [], students: [] }
};

// Basic middleware
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    next();
});

app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString(), message: 'Local server is running!' });
});

// API Routes with in-memory storage

// Get all events
app.get('/api/events', (req, res) => {
    res.json(memoryStorage.events);
});

// Save events
app.post('/api/events', (req, res) => {
    memoryStorage.events = req.body;
    res.json({ success: true, message: 'Events saved successfully' });
});

// Get all students
app.get('/api/students', (req, res) => {
    res.json(memoryStorage.students);
});

// Save students
app.post('/api/students', (req, res) => {
    memoryStorage.students = req.body;
    res.json({ success: true, message: 'Students saved successfully' });
});

// Get all downloads
app.get('/api/downloads', (req, res) => {
    res.json(memoryStorage.downloads);
});

// Save downloads
app.post('/api/downloads', (req, res) => {
    memoryStorage.downloads = req.body;
    res.json({ success: true, message: 'Downloads saved successfully' });
});

// Add new download log
app.post('/api/log-download', (req, res) => {
    if (!memoryStorage.downloads.downloads) {
        memoryStorage.downloads.downloads = [];
    }
    
    const downloadLog = {
        ...req.body,
        timestamp: new Date().toISOString()
    };
    
    memoryStorage.downloads.downloads.push(downloadLog);
    res.json({ success: true, message: 'Download logged successfully' });
});

// Get all teacher/student details
app.get('/api/teacher-student-details', (req, res) => {
    res.json(memoryStorage.teacherStudentDetails);
});

// Add teacher details
app.post('/api/teacher-details', (req, res) => {
    if (!memoryStorage.teacherStudentDetails.teachers) {
        memoryStorage.teacherStudentDetails.teachers = [];
    }
    
    const teacherDetail = {
        ...req.body,
        timestamp: new Date().toISOString(),
        type: 'teacher'
    };
    
    memoryStorage.teacherStudentDetails.teachers.push(teacherDetail);
    res.json({ success: true, message: 'Teacher details saved successfully' });
});

// Add student details
app.post('/api/student-details', (req, res) => {
    if (!memoryStorage.teacherStudentDetails.students) {
        memoryStorage.teacherStudentDetails.students = [];
    }
    
    const studentDetail = {
        ...req.body,
        timestamp: new Date().toISOString(),
        type: 'student'
    };
    
    memoryStorage.teacherStudentDetails.students.push(studentDetail);
    res.json({ success: true, message: 'Student details saved successfully' });
});

// Serve HTML files by reading them synchronously
function serveHtmlFile(filename) {
    return (req, res) => {
        try {
            const filePath = path.join(__dirname, filename);
            const content = fs.readFileSync(filePath, 'utf8');
            res.setHeader('Content-Type', 'text/html');
            res.send(content);
        } catch (error) {
            console.error('Error serving file:', filename, error);
            res.status(404).send('File not found');
        }
    };
}

// Serve static files by reading them synchronously
function serveStaticFile(filePath, contentType) {
    return (req, res) => {
        try {
            const fullPath = path.join(__dirname, filePath);
            const content = fs.readFileSync(fullPath, 'utf8');
            res.setHeader('Content-Type', contentType);
            res.send(content);
        } catch (error) {
            console.error('Error serving static file:', filePath, error);
            res.status(404).send('File not found');
        }
    };
}

// Serve specific HTML pages
app.get('/', serveHtmlFile('index.html'));
app.get('/admin', serveHtmlFile('admin-login.html'));
app.get('/admin-dashboard', serveHtmlFile('admin-dashboard-new.html'));
app.get('/verify', serveHtmlFile('student-verify-new.html'));

// Serve CSS files
app.get('/css/styles.css', serveStaticFile('css/styles.css', 'text/css'));
app.get('/css/animations.css', serveStaticFile('css/animations.css', 'text/css'));

// Serve JS files
app.get('/js/animations.js', serveStaticFile('js/animations.js', 'application/javascript'));
app.get('/js/data-manager.js', serveStaticFile('js/data-manager.js', 'application/javascript'));
app.get('/js/firebase-config.js', serveStaticFile('js/firebase-config.js', 'application/javascript'));
app.get('/js/mobile-drag.js', serveStaticFile('js/mobile-drag.js', 'application/javascript'));

// Serve manifest
app.get('/manifest.json', serveStaticFile('manifest.json', 'application/json'));
app.get('/sw.js', serveStaticFile('sw.js', 'application/javascript'));

// Catch-all handler
app.use('*', (req, res) => {
    if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({ 
            success: false, 
            message: 'API endpoint not found',
            path: req.originalUrl 
        });
    } else {
        // For other requests, serve the main page
        try {
            const filePath = path.join(__dirname, 'index.html');
            const content = fs.readFileSync(filePath, 'utf8');
            res.setHeader('Content-Type', 'text/html');
            res.send(content);
        } catch (error) {
            res.status(404).send('Page not found');
        }
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Certificate Generator is running locally!`);
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🔗 Admin: http://localhost:${PORT}/admin`);
    console.log(`✅ Verify: http://localhost:${PORT}/verify`);
    console.log(`📊 Health: http://localhost:${PORT}/health`);
    console.log(`\n💡 Press Ctrl+C to stop the server`);
});
