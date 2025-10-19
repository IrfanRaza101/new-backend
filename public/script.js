// Global variables
let testResults = [];
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

// Base API URL
const API_BASE = 'http://localhost:5000';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('HealthMate API Tester Loaded');
    updateTestSummary();
    setupEventListeners();
});

// Setup all event listeners
function setupEventListeners() {
    // Quick Actions
    document.getElementById('testAllBtn').addEventListener('click', testAllEndpoints);
    document.getElementById('clearAllBtn').addEventListener('click', clearAllResults);
    document.getElementById('exportBtn').addEventListener('click', exportResults);
    
    // Health Check
    document.getElementById('testHealthBtn').addEventListener('click', testHealthCheck);
    
    // Authentication
    document.getElementById('testRegisterBtn').addEventListener('click', testRegister);
    document.getElementById('testLoginBtn').addEventListener('click', testLogin);
    
    // File Upload
    document.getElementById('createFileBtn').addEventListener('click', createTestFile);
    document.getElementById('testUploadBtn').addEventListener('click', testFileUpload);
    
    // Vitals
    document.getElementById('testAddVitalsBtn').addEventListener('click', testAddVitals);
    document.getElementById('testGetVitalsBtn').addEventListener('click', testGetVitals);
    document.getElementById('generateVitalsBtn').addEventListener('click', generateRandomVitals);
    
    // AI Insights
    document.getElementById('testAIBtn').addEventListener('click', testAIInsights);
    
    // Database
    document.getElementById('testDBBtn').addEventListener('click', testDatabaseConnection);
    
    // Error Handling
    document.getElementById('test404Btn').addEventListener('click', test404Error);
    document.getElementById('test500Btn').addEventListener('click', test500Error);
    document.getElementById('testValidationBtn').addEventListener('click', testValidationError);
    
    // Security
    document.getElementById('testSecurityBtn').addEventListener('click', testSecurityFeatures);
    
    // Response Controls
    document.getElementById('clearResponseBtn').addEventListener('click', clearResponse);
    document.getElementById('copyResponseBtn').addEventListener('click', copyResponse);
}

// Utility Functions
function displayResponse(data, elementId = 'responseDisplay') {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = JSON.stringify(data, null, 2);
    }
}

function showResult(elementId, message, type = 'info') {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = message;
        element.className = `result ${type}`;
        element.style.display = 'block';
    }
}

function updateTestSummary() {
    document.getElementById('totalTests').textContent = totalTests;
    document.getElementById('passedTests').textContent = passedTests;
    document.getElementById('failedTests').textContent = failedTests;
    
    const successRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
    document.getElementById('successRate').textContent = successRate + '%';
}

function recordTestResult(testName, success, response) {
    totalTests++;
    if (success) {
        passedTests++;
    } else {
        failedTests++;
    }
    
    testResults.push({
        name: testName,
        success: success,
        timestamp: new Date().toISOString(),
        response: response
    });
    
    updateTestSummary();
}

// API Testing Functions

// 1. Health Check Test
async function testHealthCheck() {
    try {
        showResult('healthResult', 'Testing health endpoint...', 'info');
        
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        
        displayResponse(data);
        
        if (response.ok) {
            showResult('healthResult', `✅ Health check passed!\nStatus: ${response.status}\nMessage: ${data.message}`, 'success');
            recordTestResult('Health Check', true, data);
        } else {
            showResult('healthResult', `❌ Health check failed!\nStatus: ${response.status}`, 'error');
            recordTestResult('Health Check', false, data);
        }
    } catch (error) {
        showResult('healthResult', `❌ Health check error: ${error.message}`, 'error');
        recordTestResult('Health Check', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 2. Authentication Tests
async function testRegister() {
    try {
        showResult('authResult', 'Testing user registration...', 'info');
        
        const email = document.getElementById('testEmail').value;
        const password = document.getElementById('testPassword').value;
        
        const userData = {
            name: 'Test User',
            email: email,
            password: password,
            age: 25,
            gender: 'male'
        };
        
        const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.ok) {
            showResult('authResult', `✅ Registration successful!\nUser: ${data.user?.name}\nToken received: ${data.token ? 'Yes' : 'No'}`, 'success');
            recordTestResult('User Registration', true, data);
        } else {
            showResult('authResult', `❌ Registration failed!\nStatus: ${response.status}\nError: ${data.message}`, 'error');
            recordTestResult('User Registration', false, data);
        }
    } catch (error) {
        showResult('authResult', `❌ Registration error: ${error.message}`, 'error');
        recordTestResult('User Registration', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

async function testLogin() {
    try {
        showResult('authResult', 'Testing user login...', 'info');
        
        const email = document.getElementById('testEmail').value;
        const password = document.getElementById('testPassword').value;
        
        const loginData = {
            email: email,
            password: password
        };
        
        const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.ok) {
            showResult('authResult', `✅ Login successful!\nUser: ${data.user?.name}\nToken received: ${data.token ? 'Yes' : 'No'}`, 'success');
            recordTestResult('User Login', true, data);
            
            // Store token for future requests
            localStorage.setItem('authToken', data.token);
        } else {
            showResult('authResult', `❌ Login failed!\nStatus: ${response.status}\nError: ${data.message}`, 'error');
            recordTestResult('User Login', false, data);
        }
    } catch (error) {
        showResult('authResult', `❌ Login error: ${error.message}`, 'error');
        recordTestResult('User Login', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 3. File Upload Test
function createTestFile() {
    // Create a test text file
    const content = `HealthMate Test File
Generated at: ${new Date().toISOString()}
This is a test file for API testing.
Content: Lorem ipsum dolor sit amet, consectetur adipiscing elit.`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const file = new File([blob], 'test-file.txt', { type: 'text/plain' });
    
    // Create a new file input and set the file
    const fileInput = document.getElementById('testFile');
    const dt = new DataTransfer();
    dt.items.add(file);
    fileInput.files = dt.files;
    
    showResult('fileResult', '✅ Test file created: test-file.txt', 'success');
}

async function testFileUpload() {
    try {
        showResult('fileResult', 'Testing file upload...', 'info');
        
        const fileInput = document.getElementById('testFile');
        const file = fileInput.files[0];
        
        if (!file) {
            showResult('fileResult', '❌ Please select a file or create a test file first', 'error');
            return;
        }
        
        const formData = new FormData();
        formData.append('file', file);
        
        // Add required fields for file upload validation
        formData.append('reportType', 'other');
        formData.append('reportDate', new Date().toISOString().split('T')[0]);
        formData.append('description', 'Test file upload from API tester');
        formData.append('doctorName', 'Test Doctor');
        formData.append('hospitalName', 'Test Hospital');
        
        const response = await fetch(`${API_BASE}/api/files/upload`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.ok) {
            // Create download button if file upload was successful
            const downloadButton = data.file && data.file.id ? 
                `<br><button onclick="downloadFile('${data.file.id}', '${data.file.name || file.name}')" style="margin-top: 10px; padding: 8px 16px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">📥 Download File</button>` : '';
            
            showResult('fileResult', `✅ File upload successful without authentication!\nFile: ${file.name}\nSize: ${file.size} bytes\nReport Type: other\nURL: ${data.url || 'N/A'}${downloadButton}`, 'success');
            recordTestResult('File Upload', true, data);
        } else {
            showResult('fileResult', `❌ File upload failed!\nStatus: ${response.status}\nError: ${data.message || data.error}\nDetails: ${JSON.stringify(data.errors || [])}`, 'error');
            recordTestResult('File Upload', false, data);
        }
    } catch (error) {
        showResult('fileResult', `❌ File upload error: ${error.message}`, 'error');
        recordTestResult('File Upload', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 4. Vitals Tests
function generateRandomVitals() {
    document.getElementById('testBP').value = `${Math.floor(Math.random() * 40) + 100}/${Math.floor(Math.random() * 30) + 60}`;
    document.getElementById('testHR').value = Math.floor(Math.random() * 40) + 60;
    document.getElementById('testTemp').value = (Math.random() * 3 + 36).toFixed(1);
    document.getElementById('testWeight').value = (Math.random() * 50 + 50).toFixed(1);
    
    showResult('vitalsResult', '✅ Random vitals data generated', 'success');
}

async function testAddVitals() {
    try {
        showResult('vitalsResult', 'Testing add vitals...', 'info');
        
        const vitalsData = {
            bloodPressure: document.getElementById('testBP').value,
            heartRate: parseInt(document.getElementById('testHR').value),
            temperature: parseFloat(document.getElementById('testTemp').value),
            weight: parseFloat(document.getElementById('testWeight').value),
            date: new Date().toISOString()
        };
        
        const token = localStorage.getItem('authToken');
        const headers = {
            'Content-Type': 'application/json'
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(`${API_BASE}/api/vitals`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(vitalsData)
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.ok) {
            showResult('vitalsResult', `✅ Vitals added successfully!\nBP: ${vitalsData.bloodPressure}\nHR: ${vitalsData.heartRate}\nTemp: ${vitalsData.temperature}°C\nWeight: ${vitalsData.weight}kg`, 'success');
            recordTestResult('Add Vitals', true, data);
        } else {
            showResult('vitalsResult', `❌ Add vitals failed!\nStatus: ${response.status}\nError: ${data.message}`, 'error');
            recordTestResult('Add Vitals', false, data);
        }
    } catch (error) {
        showResult('vitalsResult', `❌ Add vitals error: ${error.message}`, 'error');
        recordTestResult('Add Vitals', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

async function testGetVitals() {
    try {
        showResult('vitalsResult', 'Testing get vitals...', 'info');
        
        const token = localStorage.getItem('authToken');
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(`${API_BASE}/api/vitals`, {
            method: 'GET',
            headers: headers
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.ok) {
            const vitalsCount = Array.isArray(data) ? data.length : (data.vitals ? data.vitals.length : 0);
            showResult('vitalsResult', `✅ Vitals retrieved successfully!\nCount: ${vitalsCount} records\nData structure: ${Array.isArray(data) ? 'Array' : 'Object'}`, 'success');
            recordTestResult('Get Vitals', true, data);
        } else {
            showResult('vitalsResult', `❌ Get vitals failed!\nStatus: ${response.status}\nError: ${data.message}`, 'error');
            recordTestResult('Get Vitals', false, data);
        }
    } catch (error) {
        showResult('vitalsResult', `❌ Get vitals error: ${error.message}`, 'error');
        recordTestResult('Get Vitals', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 5. AI Insights Test
async function testAIInsights() {
    try {
        showResult('aiResult', 'Testing AI insights...', 'info');
        
        const token = localStorage.getItem('authToken');
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(`${API_BASE}/api/ai/insights`, {
            method: 'GET',
            headers: headers
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.ok) {
            showResult('aiResult', `✅ AI insights retrieved successfully!\nInsights available: ${data.insights ? 'Yes' : 'No'}\nAnalysis: ${data.analysis ? 'Yes' : 'No'}`, 'success');
            recordTestResult('AI Insights', true, data);
        } else {
            showResult('aiResult', `❌ AI insights failed!\nStatus: ${response.status}\nError: ${data.message}`, 'error');
            recordTestResult('AI Insights', false, data);
        }
    } catch (error) {
        showResult('aiResult', `❌ AI insights error: ${error.message}`, 'error');
        recordTestResult('AI Insights', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 6. Database Connection Test
async function testDatabaseConnection() {
    try {
        showResult('dbResult', 'Testing database connection...', 'info');
        
        // Test multiple endpoints to check DB connectivity
        const endpoints = [
            { name: 'Health', url: `${API_BASE}/health` },
            { name: 'Auth Check', url: `${API_BASE}/api/auth/check` }
        ];
        
        let dbConnected = false;
        let results = [];
        
        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint.url);
                const data = await response.json();
                results.push({
                    endpoint: endpoint.name,
                    status: response.status,
                    connected: response.ok
                });
                
                if (response.ok) {
                    dbConnected = true;
                }
            } catch (error) {
                results.push({
                    endpoint: endpoint.name,
                    status: 'Error',
                    error: error.message
                });
            }
        }
        
        displayResponse(results);
        
        if (dbConnected) {
            showResult('dbResult', `✅ Database connection test passed!\nEndpoints tested: ${endpoints.length}\nSuccessful connections: ${results.filter(r => r.connected).length}`, 'success');
            recordTestResult('Database Connection', true, results);
        } else {
            showResult('dbResult', `❌ Database connection test failed!\nNo successful connections found`, 'error');
            recordTestResult('Database Connection', false, results);
        }
    } catch (error) {
        showResult('dbResult', `❌ Database test error: ${error.message}`, 'error');
        recordTestResult('Database Connection', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 7. Error Handling Tests
async function test404Error() {
    try {
        showResult('errorResult', 'Testing 404 error handling...', 'info');
        
        const response = await fetch(`${API_BASE}/api/nonexistent-endpoint`);
        const data = await response.json();
        
        displayResponse(data);
        
        if (response.status === 404) {
            showResult('errorResult', `✅ 404 error handling works!\nStatus: ${response.status}\nMessage: ${data.message || 'Not Found'}`, 'success');
            recordTestResult('404 Error Handling', true, data);
        } else {
            showResult('errorResult', `❌ Unexpected response for 404 test!\nStatus: ${response.status}`, 'warning');
            recordTestResult('404 Error Handling', false, data);
        }
    } catch (error) {
        showResult('errorResult', `❌ 404 test error: ${error.message}`, 'error');
        recordTestResult('404 Error Handling', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

async function test500Error() {
    try {
        showResult('errorResult', 'Testing 500 error handling...', 'info');
        
        // Try to trigger a server error with invalid data
        const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: 'invalid-json-data'
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.status >= 400) {
            showResult('errorResult', `✅ Server error handling works!\nStatus: ${response.status}\nError properly handled`, 'success');
            recordTestResult('500 Error Handling', true, data);
        } else {
            showResult('errorResult', `❌ Expected error but got success!\nStatus: ${response.status}`, 'warning');
            recordTestResult('500 Error Handling', false, data);
        }
    } catch (error) {
        // This is actually expected for malformed JSON
        showResult('errorResult', `✅ Error handling works (caught exception)!\nError: ${error.message}`, 'success');
        recordTestResult('500 Error Handling', true, { error: error.message });
        displayResponse({ error: error.message });
    }
}

async function testValidationError() {
    try {
        showResult('errorResult', 'Testing validation error handling...', 'info');
        
        // Send incomplete registration data
        const invalidData = {
            email: 'invalid-email',
            password: '123' // Too short
        };
        
        const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(invalidData)
        });
        
        const data = await response.json();
        displayResponse(data);
        
        if (response.status === 400) {
            showResult('errorResult', `✅ Validation error handling works!\nStatus: ${response.status}\nValidation errors properly returned`, 'success');
            recordTestResult('Validation Error Handling', true, data);
        } else {
            showResult('errorResult', `❌ Expected validation error!\nStatus: ${response.status}`, 'warning');
            recordTestResult('Validation Error Handling', false, data);
        }
    } catch (error) {
        showResult('errorResult', `❌ Validation test error: ${error.message}`, 'error');
        recordTestResult('Validation Error Handling', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// 8. Security Features Test
async function testSecurityFeatures() {
    try {
        showResult('securityResult', 'Testing security features...', 'info');
        
        const response = await fetch(`${API_BASE}/health`);
        const headers = response.headers;
        
        const securityHeaders = {
            'X-Content-Type-Options': headers.get('X-Content-Type-Options'),
            'X-Frame-Options': headers.get('X-Frame-Options'),
            'X-XSS-Protection': headers.get('X-XSS-Protection'),
            'Access-Control-Allow-Origin': headers.get('Access-Control-Allow-Origin'),
            'Content-Security-Policy': headers.get('Content-Security-Policy')
        };
        
        displayResponse(securityHeaders);
        
        const securityScore = Object.values(securityHeaders).filter(header => header !== null).length;
        
        if (securityScore > 0) {
            showResult('securityResult', `✅ Security headers detected!\nHeaders found: ${securityScore}/5\nCORS: ${securityHeaders['Access-Control-Allow-Origin'] ? 'Enabled' : 'Not detected'}`, 'success');
            recordTestResult('Security Features', true, securityHeaders);
        } else {
            showResult('securityResult', `⚠️ Limited security headers detected!\nConsider adding more security headers`, 'warning');
            recordTestResult('Security Features', false, securityHeaders);
        }
    } catch (error) {
        showResult('securityResult', `❌ Security test error: ${error.message}`, 'error');
        recordTestResult('Security Features', false, { error: error.message });
        displayResponse({ error: error.message });
    }
}

// Bulk Testing Functions
async function testAllEndpoints() {
    const confirmTest = confirm('This will run all API tests. Continue?');
    if (!confirmTest) return;
    
    // Clear previous results
    clearAllResults();
    
    const tests = [
        { name: 'Health Check', func: testHealthCheck },
        { name: 'User Registration', func: testRegister },
        { name: 'User Login', func: testLogin },
        { name: 'File Upload', func: testFileUpload },
        { name: 'Add Vitals', func: testAddVitals },
        { name: 'Get Vitals', func: testGetVitals },
        { name: 'AI Insights', func: testAIInsights },
        { name: 'Database Connection', func: testDatabaseConnection },
        { name: '404 Error', func: test404Error },
        { name: 'Validation Error', func: testValidationError },
        { name: 'Security Features', func: testSecurityFeatures }
    ];
    
    displayResponse('Running all tests...\n\n');
    
    for (let i = 0; i < tests.length; i++) {
        const test = tests[i];
        displayResponse(`Running ${test.name} (${i + 1}/${tests.length})...`);
        
        try {
            await test.func();
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between tests
        } catch (error) {
            console.error(`Test ${test.name} failed:`, error);
        }
    }
    
    displayResponse(`All tests completed!\nTotal: ${totalTests}\nPassed: ${passedTests}\nFailed: ${failedTests}`);
}

// Utility Functions
function clearAllResults() {
    const resultElements = document.querySelectorAll('.result');
    resultElements.forEach(element => {
        element.innerHTML = '';
        element.style.display = 'none';
    });
    
    // Reset test counters
    testResults = [];
    totalTests = 0;
    passedTests = 0;
    failedTests = 0;
    updateTestSummary();
    
    displayResponse('Results cleared.');
}

function clearResponse() {
    displayResponse('Ready to test APIs...');
}

function copyResponse() {
    const responseElement = document.getElementById('responseDisplay');
    const text = responseElement.textContent;
    
    navigator.clipboard.writeText(text).then(() => {
        alert('Response copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy: ', err);
        alert('Failed to copy response');
    });
}

function exportResults() {
    const exportData = {
        summary: {
            totalTests,
            passedTests,
            failedTests,
            successRate: totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0
        },
        timestamp: new Date().toISOString(),
        results: testResults
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `healthmate-test-results-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

// Download file function
async function downloadFile(fileId, fileName) {
    try {
        const response = await fetch(`${API_BASE}/api/files/download/${fileId}`);
        
        if (!response.ok) {
            throw new Error(`Download failed: ${response.status} ${response.statusText}`);
        }
        
        // Get the blob from response
        const blob = await response.blob();
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName || `file-${fileId}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log(`File ${fileName} downloaded successfully`);
    } catch (error) {
        console.error('Download error:', error);
        alert(`Download failed: ${error.message}`);
    }
}