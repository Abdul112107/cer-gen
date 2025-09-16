const fs = require('fs').promises;
const path = require('path');

// Helper function to read JSON file
async function readJsonFile(filePath) {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${filePath}:`, error);
        // Return appropriate default structure based on file type
        if (filePath.includes('events.json')) {
            return { events: {} };
        } else if (filePath.includes('downloads.json')) {
            return { downloads: [] };
        } else if (filePath.includes('teacher-student-details.json')) {
            return { teachers: [], students: [] };
        }
        return {};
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

exports.handler = async (event, context) => {
    // Enable CORS
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    };

    // Handle preflight requests
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    try {
        const { httpMethod, path: requestPath, body } = event;
        
        // Define data file paths (adjust these paths as needed for Netlify)
        const dataDir = path.join(process.cwd(), 'data');
        const EVENTS_FILE = path.join(dataDir, 'events.json');
        const STUDENTS_FILE = path.join(dataDir, 'students.json');
        const DOWNLOADS_FILE = path.join(dataDir, 'downloads.json');
        const TEACHER_STUDENT_DETAILS_FILE = path.join(dataDir, 'teacher-student-details.json');

        // Parse request path to get API endpoint
        const apiPath = requestPath.replace('/.netlify/functions/api', '');

        switch (`${httpMethod}:${apiPath}`) {
            case 'GET:/events':
                const events = await readJsonFile(EVENTS_FILE);
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify(events)
                };

            case 'POST:/events':
                const success = await writeJsonFile(EVENTS_FILE, JSON.parse(body));
                return {
                    statusCode: success ? 200 : 500,
                    headers,
                    body: JSON.stringify({ 
                        success, 
                        message: success ? 'Events saved successfully' : 'Failed to save events' 
                    })
                };

            case 'GET:/students':
                const students = await readJsonFile(STUDENTS_FILE);
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify(students)
                };

            case 'POST:/students':
                const studentsSuccess = await writeJsonFile(STUDENTS_FILE, JSON.parse(body));
                return {
                    statusCode: studentsSuccess ? 200 : 500,
                    headers,
                    body: JSON.stringify({ 
                        success: studentsSuccess, 
                        message: studentsSuccess ? 'Students saved successfully' : 'Failed to save students' 
                    })
                };

            case 'GET:/downloads':
                const downloads = await readJsonFile(DOWNLOADS_FILE);
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify(downloads)
                };

            case 'POST:/downloads':
                const downloadsSuccess = await writeJsonFile(DOWNLOADS_FILE, JSON.parse(body));
                return {
                    statusCode: downloadsSuccess ? 200 : 500,
                    headers,
                    body: JSON.stringify({ 
                        success: downloadsSuccess, 
                        message: downloadsSuccess ? 'Downloads saved successfully' : 'Failed to save downloads' 
                    })
                };

            case 'POST:/log-download':
                const downloadData = await readJsonFile(DOWNLOADS_FILE);
                if (!downloadData.downloads) {
                    downloadData.downloads = [];
                }
                
                const downloadLog = {
                    ...JSON.parse(body),
                    timestamp: new Date().toISOString()
                };
                
                downloadData.downloads.push(downloadLog);
                
                const logSuccess = await writeJsonFile(DOWNLOADS_FILE, downloadData);
                return {
                    statusCode: logSuccess ? 200 : 500,
                    headers,
                    body: JSON.stringify({ 
                        success: logSuccess, 
                        message: logSuccess ? 'Download logged successfully' : 'Failed to log download' 
                    })
                };

            case 'GET:/teacher-student-details':
                const details = await readJsonFile(TEACHER_STUDENT_DETAILS_FILE);
                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify(details)
                };

            case 'POST:/teacher-details':
                const teacherDetails = await readJsonFile(TEACHER_STUDENT_DETAILS_FILE);
                if (!teacherDetails.teachers) {
                    teacherDetails.teachers = [];
                }
                
                const teacherDetail = {
                    ...JSON.parse(body),
                    timestamp: new Date().toISOString(),
                    type: 'teacher'
                };
                
                teacherDetails.teachers.push(teacherDetail);
                
                const teacherSuccess = await writeJsonFile(TEACHER_STUDENT_DETAILS_FILE, teacherDetails);
                return {
                    statusCode: teacherSuccess ? 200 : 500,
                    headers,
                    body: JSON.stringify({ 
                        success: teacherSuccess, 
                        message: teacherSuccess ? 'Teacher details saved successfully' : 'Failed to save teacher details' 
                    })
                };

            case 'POST:/student-details':
                const studentDetails = await readJsonFile(TEACHER_STUDENT_DETAILS_FILE);
                if (!studentDetails.students) {
                    studentDetails.students = [];
                }
                
                const studentDetail = {
                    ...JSON.parse(body),
                    timestamp: new Date().toISOString(),
                    type: 'student'
                };
                
                studentDetails.students.push(studentDetail);
                
                const studentSuccess = await writeJsonFile(TEACHER_STUDENT_DETAILS_FILE, studentDetails);
                return {
                    statusCode: studentSuccess ? 200 : 500,
                    headers,
                    body: JSON.stringify({ 
                        success: studentSuccess, 
                        message: studentSuccess ? 'Student details saved successfully' : 'Failed to save student details' 
                    })
                };

            default:
                return {
                    statusCode: 404,
                    headers,
                    body: JSON.stringify({ error: 'API endpoint not found' })
                };
        }
    } catch (error) {
        console.error('Function error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};
