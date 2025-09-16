/**
 * Firebase Configuration for Netlify Deployment
 * Provides persistent data storage that works with static hosting
 */

// Firebase configuration - Replace with your own config
const firebaseConfig = {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
};

class FirebaseDataManager {
    constructor() {
        this.initialized = false;
        this.fallbackManager = new DataManager(); // Fallback to localStorage
        this.initializeFirebase();
    }

    async initializeFirebase() {
        try {
            // Check if Firebase is already loaded
            if (typeof firebase === 'undefined') {
                console.warn('Firebase not loaded, using localStorage fallback');
                return;
            }

            // Initialize Firebase
            if (!firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }

            this.database = firebase.database();
            this.initialized = true;
            console.log('Firebase initialized successfully');
        } catch (error) {
            console.error('Firebase initialization failed:', error);
            console.log('Using localStorage fallback');
        }
    }

    async get(path) {
        if (!this.initialized) {
            return this.fallbackManager.apiCall(path, 'GET');
        }

        try {
            const snapshot = await this.database.ref(path.replace('/', '')).once('value');
            return snapshot.val() || this.getDefaultData(path);
        } catch (error) {
            console.error('Firebase get failed:', error);
            return this.fallbackManager.apiCall(path, 'GET');
        }
    }

    async set(path, data) {
        if (!this.initialized) {
            return this.fallbackManager.apiCall(path, 'POST', data);
        }

        try {
            await this.database.ref(path.replace('/', '')).set(data);
            return { success: true, message: 'Data saved to Firebase' };
        } catch (error) {
            console.error('Firebase set failed:', error);
            return this.fallbackManager.apiCall(path, 'POST', data);
        }
    }

    getDefaultData(path) {
        switch(path) {
            case '/events':
                return { events: {} };
            case '/students':
                return {};
            case '/downloads':
                return { downloads: [] };
            case '/teacher-student-details':
                return { teachers: [], students: [] };
            default:
                return {};
        }
    }

    // API methods
    async getEvents() {
        return await this.get('/events');
    }

    async saveEvents(events) {
        return await this.set('/events', events);
    }

    async getStudents() {
        return await this.get('/students');
    }

    async saveStudents(students) {
        return await this.set('/students', students);
    }

    async getDownloads() {
        return await this.get('/downloads');
    }

    async saveDownloads(downloads) {
        return await this.set('/downloads', downloads);
    }

    async logDownload(downloadData) {
        const downloads = await this.getDownloads();
        if (!downloads.downloads) {
            downloads.downloads = [];
        }
        
        downloadData.timestamp = new Date().toISOString();
        downloads.downloads.push(downloadData);
        
        return await this.saveDownloads(downloads);
    }

    async getTeacherStudentDetails() {
        return await this.get('/teacher-student-details');
    }

    async saveTeacherDetails(details) {
        const data = await this.getTeacherStudentDetails();
        if (!data.teachers) {
            data.teachers = [];
        }
        
        details.timestamp = new Date().toISOString();
        details.type = 'teacher';
        data.teachers.push(details);
        
        return await this.set('/teacher-student-details', data);
    }

    async saveStudentDetails(details) {
        const data = await this.getTeacherStudentDetails();
        if (!data.students) {
            data.students = [];
        }
        
        details.timestamp = new Date().toISOString();
        details.type = 'student';
        data.students.push(details);
        
        return await this.set('/teacher-student-details', data);
    }
}

// Create global instance - will fallback to localStorage if Firebase fails
window.firebaseDataManager = new FirebaseDataManager();
