const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
// Use environment variable for port, fallback to 3001 for local development
const PORT = process.env.PORT || 3001;

// Enhanced middleware for production
app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? [process.env.FRONTEND_URL || '*']
        : '*',
    credentials: true
}));

// Security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files with proper cache headers and explicit paths for serverless
app.use('/css', express.static(path.join(__dirname, 'css'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0',
    setHeaders: (res, path) => {
        res.setHeader('Content-Type', 'text/css');
    }
}));

app.use('/js', express.static(path.join(__dirname, 'js'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0',
    setHeaders: (res, path) => {
        res.setHeader('Content-Type', 'application/javascript');
    }
}));

app.use('/images', express.static(path.join(__dirname, 'images'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0'
}));

app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0'
}));

// Serve manifest.json and other root static files
app.get('/manifest.json', (req, res) => {
    res.sendFile(path.join(__dirname, 'manifest.json'));
});

app.get('/sw.js', (req, res) => {
    res.setHeader('Content-Type', 'application/javascript');
    res.sendFile(path.join(__dirname, 'sw.js'));
});

// Generic static file handler
app.use(express.static('.', {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0'
}));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Data file paths
const EVENTS_FILE = path.join(__dirname, 'data', 'events.json');
const STUDENTS_FILE = path.join(__dirname, 'data', 'students.json');
const DOWNLOADS_FILE = path.join(__dirname, 'data', 'downloads.json');
const TEACHER_STUDENT_DETAILS_FILE = path.join(__dirname, 'data', 'teacher-student-details.json');

// Initialize data directory and files
async function initializeDataFiles() {
    const dataDir = path.join(__dirname, 'data');
    
    try {
        await fs.mkdir(dataDir, { recursive: true });
        
        const files = [
            { path: EVENTS_FILE, default: { events: {} } },
            { path: STUDENTS_FILE, default: {} },
            { path: DOWNLOADS_FILE, default: { downloads: [] } },
            { path: TEACHER_STUDENT_DETAILS_FILE, default: { teachers: [], students: [] } }
        ];
        
        for (const file of files) {
            try {
                await fs.access(file.path);
            } catch {
                await fs.writeFile(file.path, JSON.stringify(file.default, null, 2));
                console.log(`Created ${file.path}`);
            }
        }
    } catch (error) {
        console.error('Error initializing data files:', error);
    }
}

// Helper function to read JSON file with lazy initialization
async function readJsonFile(filePath) {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.log(`File not found ${filePath}, creating with default data`);
        
        // Create default data based on file type
        let defaultData;
        if (filePath.includes('events.json')) {
            defaultData = { events: {} };
        } else if (filePath.includes('downloads.json')) {
            defaultData = { downloads: [] };
        } else if (filePath.includes('teacher-student-details.json')) {
            defaultData = { teachers: [], students: [] };
        } else {
            defaultData = {};
        }
        
        // Try to create the directory and file
        try {
            const dir = path.dirname(filePath);
            await fs.mkdir(dir, { recursive: true });
            await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2));
            console.log(`Created ${filePath}`);
        } catch (writeError) {
            console.error(`Could not create ${filePath}:`, writeError);
        }
        
        return defaultData;
    }
}

// Helper function to write JSON file
async function writeJsonFile(filePath, data) {
    try {
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`Error writing ${filePath}:`, error);
        return false;
    }
}

// API Routes

// Get all events
app.get('/api/events', async (req, res) => {
    const events = await readJsonFile(EVENTS_FILE);
    res.json(events);
});

// Save events
app.post('/api/events', async (req, res) => {
    const success = await writeJsonFile(EVENTS_FILE, req.body);
    if (success) {
        res.json({ success: true, message: 'Events saved successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save events' });
    }
});

// Get all students
app.get('/api/students', async (req, res) => {
    const students = await readJsonFile(STUDENTS_FILE);
    res.json(students);
});

// Save students
app.post('/api/students', async (req, res) => {
    const success = await writeJsonFile(STUDENTS_FILE, req.body);
    if (success) {
        res.json({ success: true, message: 'Students saved successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save students' });
    }
});

// Get all downloads
app.get('/api/downloads', async (req, res) => {
    const downloads = await readJsonFile(DOWNLOADS_FILE);
    res.json(downloads);
});

// Save downloads
app.post('/api/downloads', async (req, res) => {
    const success = await writeJsonFile(DOWNLOADS_FILE, req.body);
    if (success) {
        res.json({ success: true, message: 'Downloads saved successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save downloads' });
    }
});

// Add new download log
app.post('/api/log-download', async (req, res) => {
    try {
        const downloads = await readJsonFile(DOWNLOADS_FILE);
        if (!downloads.downloads) {
            downloads.downloads = [];
        }
        
        const downloadLog = {
            ...req.body,
            timestamp: new Date().toISOString()
        };
        
        downloads.downloads.push(downloadLog);
        
        const success = await writeJsonFile(DOWNLOADS_FILE, downloads);
        if (success) {
            res.json({ success: true, message: 'Download logged successfully' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to log download' });
        }
    } catch (error) {
        console.error('Error logging download:', error);
        res.status(500).json({ success: false, message: 'Failed to log download' });
    }
});

// Get all teacher/student details
app.get('/api/teacher-student-details', async (req, res) => {
    const details = await readJsonFile(TEACHER_STUDENT_DETAILS_FILE);
    res.json(details);
});

// Add teacher details
app.post('/api/teacher-details', async (req, res) => {
    try {
        const details = await readJsonFile(TEACHER_STUDENT_DETAILS_FILE);
        if (!details.teachers) {
            details.teachers = [];
        }
        
        const teacherDetail = {
            ...req.body,
            timestamp: new Date().toISOString(),
            type: 'teacher'
        };
        
        details.teachers.push(teacherDetail);
        
        const success = await writeJsonFile(TEACHER_STUDENT_DETAILS_FILE, details);
        if (success) {
            res.json({ success: true, message: 'Teacher details saved successfully' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to save teacher details' });
        }
    } catch (error) {
        console.error('Error saving teacher details:', error);
        res.status(500).json({ success: false, message: 'Failed to save teacher details' });
    }
});

// Add student details
app.post('/api/student-details', async (req, res) => {
    try {
        const details = await readJsonFile(TEACHER_STUDENT_DETAILS_FILE);
        if (!details.students) {
            details.students = [];
        }
        
        const studentDetail = {
            ...req.body,
            timestamp: new Date().toISOString(),
            type: 'student'
        };
        
        details.students.push(studentDetail);
        
        const success = await writeJsonFile(TEACHER_STUDENT_DETAILS_FILE, details);
        if (success) {
            res.json({ success: true, message: 'Student details saved successfully' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to save student details' });
        }
    } catch (error) {
        console.error('Error saving student details:', error);
        res.status(500).json({ success: false, message: 'Failed to save student details' });
    }
});

// Serve specific HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-login.html'));
});

app.get('/admin-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-dashboard-new.html'));
});

app.get('/verify', (req, res) => {
    res.sendFile(path.join(__dirname, 'student-verify-new.html'));
});

// Catch-all handler for 404s
app.use('*', (req, res) => {
    // If it's an API request, return JSON error
    if (req.originalUrl.startsWith('/api/')) {
        res.status(404).json({ 
            success: false, 
            message: 'API endpoint not found',
            path: req.originalUrl 
        });
    } else {
        // For other requests, serve the main page (SPA behavior)
        res.sendFile(path.join(__dirname, 'index.html'));
    }
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production' 
            ? 'Internal server error' 
            : err.message
    });
});

// Initialize data files and start server
(async () => {
    // Only initialize data files if running locally, not in serverless
    if (require.main === module) {
        await initializeDataFiles();
        
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`🚀 Certificate Generator Server running at:`);
            console.log(`   Local: http://localhost:${PORT}`);
            console.log(`   Network: http://192.168.1.2:${PORT}`);
            console.log(`\n📋 Admin Login Credentials:`);
            console.log(`   Username: leo   | Password: leodas`);
            console.log(`\n🛠️  To stop the server, press Ctrl+C`);
            console.log(`\n🌐 Share with friends on same WiFi:`);
            console.log(`   Your friends can access: http://192.168.1.2:${PORT}`);
            console.log(`\n✅ Database initialized successfully!`);
        });
    }
})();

// Export app for serverless deployment
module.exports = app;
