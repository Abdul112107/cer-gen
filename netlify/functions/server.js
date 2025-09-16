const express = require('express');
const serverless = require('serverless-http');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();

// Enhanced middleware for production
app.use(cors({
    origin: '*',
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

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Simple in-memory storage for Netlify
let eventsData = { events: {} };
let studentsData = {};
let downloadsData = { downloads: [] };
let teacherStudentData = { teachers: [], students: [] };

// API Routes
app.get('/api/events', async (req, res) => {
    res.json(eventsData);
});

app.post('/api/events', async (req, res) => {
    eventsData = req.body;
    res.json({ success: true, message: 'Events saved successfully' });
});

app.get('/api/students', async (req, res) => {
    res.json(studentsData);
});

app.post('/api/students', async (req, res) => {
    studentsData = req.body;
    res.json({ success: true, message: 'Students saved successfully' });
});

app.get('/api/downloads', async (req, res) => {
    res.json(downloadsData);
});

app.post('/api/downloads', async (req, res) => {
    downloadsData = req.body;
    res.json({ success: true, message: 'Downloads saved successfully' });
});

app.post('/api/log-download', async (req, res) => {
    try {
        const downloadLog = {
            ...req.body,
            timestamp: new Date().toISOString()
        };
        
        downloadsData.downloads.push(downloadLog);
        res.json({ success: true, message: 'Download logged successfully' });
    } catch (error) {
        console.error('Error logging download:', error);
        res.status(500).json({ success: false, message: 'Failed to log download' });
    }
});

app.get('/api/teacher-student-details', async (req, res) => {
    res.json(teacherStudentData);
});

app.post('/api/teacher-details', async (req, res) => {
    try {
        const teacherDetail = {
            ...req.body,
            timestamp: new Date().toISOString(),
            type: 'teacher'
        };
        
        teacherStudentData.teachers.push(teacherDetail);
        res.json({ success: true, message: 'Teacher details saved successfully' });
    } catch (error) {
        console.error('Error saving teacher details:', error);
        res.status(500).json({ success: false, message: 'Failed to save teacher details' });
    }
});

app.post('/api/student-details', async (req, res) => {
    try {
        const studentDetail = {
            ...req.body,
            timestamp: new Date().toISOString(),
            type: 'student'
        };
        
        teacherStudentData.students.push(studentDetail);
        res.json({ success: true, message: 'Student details saved successfully' });
    } catch (error) {
        console.error('Error saving student details:', error);
        res.status(500).json({ success: false, message: 'Failed to save student details' });
    }
});

// Export for Netlify Functions
module.exports.handler = serverless(app);
