// Simple fallback for Netlify deployment
console.log('🔧 Netlify fallback script loading...');

// Create a basic sample certificate using canvas
function createSampleCertificate() {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 600);
    
    // Border
    ctx.strokeStyle = '#4A9B8E';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 760, 560);
    
    // Inner border
    ctx.strokeStyle = '#1B2951';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 40, 720, 520);
    
    // Title
    ctx.fillStyle = '#1B2951';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF COMPLETION', 400, 120);
    
    // Subtitle
    ctx.fillStyle = '#4A9B8E';
    ctx.font = '24px Arial';
    ctx.fillText('This is to certify that', 400, 180);
    
    // Name area (students will see their name here)
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 36px Arial';
    ctx.fillText('[STUDENT NAME]', 400, 250);
    
    // Completion text
    ctx.fillStyle = '#4A9B8E';
    ctx.font = '24px Arial';
    ctx.fillText('has successfully completed the', 400, 320);
    
    // Event name
    ctx.fillStyle = '#1B2951';
    ctx.font = 'bold 32px Arial';
    ctx.fillText('[EVENT NAME]', 400, 380);
    
    // Footer
    ctx.fillStyle = '#666666';
    ctx.font = '18px Arial';
    ctx.fillText('Date: _______________', 250, 480);
    ctx.fillText('Instructor: _______________', 550, 480);
    
    return canvas.toDataURL('image/png');
}

// Generate sample certificate on demand
function getSampleCertificate() {
    try {
        if (typeof document !== 'undefined') {
            return createSampleCertificate();
        }
    } catch (e) {
        console.log('⚠️ Could not generate sample certificate:', e);
    }
    return null;
}

// Fallback events data
const FALLBACK_EVENTS = {
    events: {
        "web-development-workshop": {
            id: "web-development-workshop",
            name: "Web Development Workshop",
            description: "Learn modern web development techniques",
            get certificate() { return getSampleCertificate(); },
            database: {
                "310624243001": "Aakash Kumar",
                "310624243002": "Aaliya Sharma", 
                "310624243003": "Abdul Rahman N",
                "310624243004": "Ahmed Ali",
                "310624243005": "Ananya Patel"
            },
            downloads: []
        },
        "ai-machine-learning-seminar": {
            id: "ai-machine-learning-seminar", 
            name: "AI & Machine Learning Seminar",
            description: "Introduction to AI and ML concepts",
            get certificate() { return getSampleCertificate(); },
            database: {
                "310624243001": "Aakash Kumar",
                "310624243002": "Aaliya Sharma",
                "310624243003": "Abdul Rahman N"
            },
            downloads: []
        }
    }
};

// Simple function to get fallback data
function getFallbackData(url) {
    console.log('📋 Getting fallback data for:', url);
    
    if (url.includes('/api/events')) {
        return FALLBACK_EVENTS;
    } else if (url.includes('/api/students')) {
        return {};
    } else if (url.includes('/api/downloads')) {
        return { downloads: [] };
    } else if (url.includes('/api/teacher-student-details')) {
        return { teachers: [], students: [] };
    }
    return {};
}

// Wait for page to load, then check if loadEvents exists and enhance it
document.addEventListener('DOMContentLoaded', function() {
    console.log('📱 Page loaded, checking for loadEvents function...');
    
    // Wait a bit for the page to fully initialize
    setTimeout(function() {
        if (typeof window.loadEvents === 'function') {
            console.log('✅ Found loadEvents function, enhancing it...');
            const originalLoadEvents = window.loadEvents;
            
            // Replace with enhanced version
            window.loadEvents = async function() {
                console.log('🔄 Enhanced loadEvents called');
                try {
                    // Try original first
                    await originalLoadEvents();
                } catch (error) {
                    console.log('⚠️ Original loadEvents failed, using fallback');
                    
                    // Use fallback data
                    const eventsData = FALLBACK_EVENTS;
                    window.events = eventsData.events || {};
                    
                    const eventsList = document.getElementById('eventsList');
                    if (!eventsList) {
                        console.log('❌ eventsList element not found');
                        return;
                    }
                    
                    eventsList.innerHTML = '';
                    
                    if (Object.keys(window.events).length === 0) {
                        eventsList.innerHTML = '<p style="color: #dc3545;">No events available. Please contact the administrator.</p>';
                        return;
                    }
                    
                    console.log('🎉 Rendering fallback events:', Object.keys(window.events));
                    
                    Object.values(window.events).forEach(event => {
                        const eventCard = document.createElement('div');
                        eventCard.className = 'event-card';
                        eventCard.style.cssText = `
                            border: 2px solid #ddd;
                            border-radius: 8px;
                            padding: 1.5rem;
                            cursor: pointer;
                            transition: all 0.3s;
                            background: white;
                            margin-bottom: 1rem;
                        `;
                        
                        eventCard.innerHTML = `
                            <h3 style="margin: 0 0 0.5rem 0; color: #333;">${event.name}</h3>
                            <p style="color: #666; margin: 0 0 1rem 0;">${event.description}</p>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <small style="color: #888;">📊 ${Object.keys(event.database || {}).length} registered students</small>
                                <div style="color: ${event.certificate ? '#28a745' : '#dc3545'};">
                                    ${event.certificate ? '✅ Certificate Available' : '❌ No Certificate'}
                                </div>
                            </div>
                        `;
                        
                        // Add click handler
                        eventCard.addEventListener('click', () => {
                            if (typeof window.selectEvent === 'function') {
                                window.selectEvent(event);
                            }
                        });
                        
                        // Add hover effects
                        eventCard.addEventListener('mouseenter', () => {
                            eventCard.style.borderColor = '#667eea';
                            eventCard.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.2)';
                        });
                        eventCard.addEventListener('mouseleave', () => {
                            eventCard.style.borderColor = '#ddd';
                            eventCard.style.boxShadow = 'none';
                        });
                        
                        eventsList.appendChild(eventCard);
                    });
                }
            };
            
            console.log('✅ loadEvents enhanced successfully');
        } else {
            console.log('❌ loadEvents function not found');
        }
    }, 500);
});

console.log('✅ Netlify fallback script loaded successfully!');
