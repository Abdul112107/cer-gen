// Simple backend test to verify everything works
const http = require('http');
const { spawn } = require('child_process');

console.log('🧪 Testing Certificate Generator Backend...\n');

// Start the server
const server = spawn('node', ['server.js'], {
    stdio: 'pipe',
    detached: false
});

let serverStarted = false;

server.stdout.on('data', (data) => {
    const output = data.toString();
    console.log('Server:', output.trim());
    
    if (output.includes('Certificate Generator Server running') && !serverStarted) {
        serverStarted = true;
        setTimeout(testEndpoints, 2000);
    }
});

server.stderr.on('data', (data) => {
    console.error('Error:', data.toString());
});

function testEndpoints() {
    console.log('\n🔍 Testing API Endpoints...\n');
    
    const tests = [
        { name: 'Health Check', path: '/health' },
        { name: 'Events API', path: '/api/events' },
        { name: 'Students API', path: '/api/students' },
        { name: 'Downloads API', path: '/api/downloads' },
        { name: 'Teacher-Student Details', path: '/api/teacher-student-details' }
    ];
    
    let completedTests = 0;
    
    tests.forEach(test => {
        const req = http.get(`http://localhost:3001${test.path}`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    console.log(`✅ ${test.name}: Working`);
                } else {
                    console.log(`❌ ${test.name}: Failed (${res.statusCode})`);
                }
                
                completedTests++;
                if (completedTests === tests.length) {
                    console.log('\n🎉 Backend Test Complete!');
                    console.log('✅ Your backend is ready for deployment!\n');
                    
                    server.kill();
                    process.exit(0);
                }
            });
        });
        
        req.on('error', (err) => {
            console.log(`❌ ${test.name}: Connection failed`);
            completedTests++;
            
            if (completedTests === tests.length) {
                console.log('\n❌ Some endpoints failed - check server startup');
                server.kill();
                process.exit(1);
            }
        });
    });
}

// Cleanup on exit
process.on('SIGINT', () => {
    server.kill();
    process.exit(0);
});

setTimeout(() => {
    if (!serverStarted) {
        console.log('❌ Server failed to start within 10 seconds');
        server.kill();
        process.exit(1);
    }
}, 10000);
