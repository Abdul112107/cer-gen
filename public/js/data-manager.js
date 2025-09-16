/**
 * Data Manager for Netlify Deployment
 * Handles data persistence using localStorage as fallback
 */

class DataManager {
    constructor() {
        this.apiBase = '/.netlify/functions/api';
        this.isNetlify = window.location.hostname.includes('netlify');
    }

    // Helper method to make API calls
    async apiCall(endpoint, method = 'GET', data = null) {
        const url = `${this.apiBase}${endpoint}`;
        
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API call failed:', error);
            
            // Fallback to localStorage for development or when API fails
            return this.fallbackStorage(endpoint, method, data);
        }
    }

    // Fallback storage using localStorage
    fallbackStorage(endpoint, method, data) {
        const key = endpoint.replace('/', '');
        
        if (method === 'GET') {
            const stored = localStorage.getItem(key);
            if (stored) {
                return JSON.parse(stored);
            }
            
            // Return default structure based on endpoint
            switch(endpoint) {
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
        } else if (method === 'POST') {
            localStorage.setItem(key, JSON.stringify(data));
            return { success: true, message: `${key} saved to localStorage` };
        }
    }

    // Events API
    async getEvents() {
        return await this.apiCall('/events');
    }

    async saveEvents(events) {
        return await this.apiCall('/events', 'POST', events);
    }

    // Students API
    async getStudents() {
        return await this.apiCall('/students');
    }

    async saveStudents(students) {
        return await this.apiCall('/students', 'POST', students);
    }

    // Downloads API
    async getDownloads() {
        return await this.apiCall('/downloads');
    }

    async saveDownloads(downloads) {
        return await this.apiCall('/downloads', 'POST', downloads);
    }

    async logDownload(downloadData) {
        return await this.apiCall('/log-download', 'POST', downloadData);
    }

    // Teacher/Student Details API
    async getTeacherStudentDetails() {
        return await this.apiCall('/teacher-student-details');
    }

    async saveTeacherDetails(details) {
        return await this.apiCall('/teacher-details', 'POST', details);
    }

    async saveStudentDetails(details) {
        return await this.apiCall('/student-details', 'POST', details);
    }
}

// Create global instance
window.dataManager = new DataManager();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataManager;
}
