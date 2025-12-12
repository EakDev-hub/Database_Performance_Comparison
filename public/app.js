const API_BASE = 'http://localhost:3000/api';

// Check health status on page load
window.addEventListener('DOMContentLoaded', () => {
    checkHealth();
    setInterval(checkHealth, 10000); // Check every 10 seconds
});

// Check database connection health
async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        
        updateHealthStatus('mongo', data.connections.mongodb);
        updateHealthStatus('postgres', data.connections.postgres);
        updateHealthStatus('opensearch', data.connections.opensearch);
        updateHealthStatus('memcache', data.connections.memcache);
    } catch (error) {
        console.error('Health check failed:', error);
    }
}

function updateHealthStatus(db, isConnected) {
    const statusDot = document.getElementById(`${db}-status`);
    const statusText = document.getElementById(`${db}-text`);
    
    if (isConnected) {
        statusDot.classList.add('connected');
        statusDot.classList.remove('disconnected');
        statusText.textContent = 'Connected';
        statusText.className = 'success-message';
    } else {
        statusDot.classList.add('disconnected');
        statusDot.classList.remove('connected');
        statusText.textContent = 'Disconnected';
        statusText.className = 'error-message';
    }
}

// Run quick performance test
async function runQuickTest() {
    const resultBox = document.getElementById('quickTestResult');
    resultBox.innerHTML = '<div class="loading"></div> Running quick test...';
    
    try {
        const response = await fetch(`${API_BASE}/benchmark/quick-test`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        });
        
        const data = await response.json();
        
        if (data.success) {
            const html = `
                <h3>Quick Test Results</h3>
                <table class="performance-table">
                    <thead>
                        <tr>
                            <th>Database</th>
                            <th>Write Time (ms)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>MongoDB</td>
                            <td>${data.results.mongodb}ms</td>
                        </tr>
                        <tr>
                            <td>PostgreSQL</td>
                            <td>${data.results.postgres}ms</td>
                        </tr>
                        <tr>
                            <td>OpenSearch</td>
                            <td>${data.results.opensearch}ms</td>
                        </tr>
                        <tr>
                            <td>Memcache</td>
                            <td>${data.results.memcache}ms</td>
                        </tr>
                    </tbody>
                </table>
            `;
            resultBox.innerHTML = html;
        }
    } catch (error) {
        resultBox.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}

// Run comprehensive benchmark
async function runBenchmark() {
    const operations = document.getElementById('operations').value;
    const resultBox = document.getElementById('benchmarkResult');
    
    resultBox.innerHTML = '<div class="loading"></div> Running benchmark... This may take a while...';
    
    try {
        const response = await fetch(`${API_BASE}/benchmark/run`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operations: parseInt(operations) }),
        });
        
        const data = await response.json();
        
        if (data.success) {
            const html = `
                <h3>Benchmark Results (${operations} operations)</h3>
                
                <h4>MongoDB</h4>
                <table class="performance-table">
                    <thead>
                        <tr>
                            <th>Operation</th>
                            <th>Avg (ms)</th>
                            <th>Min (ms)</th>
                            <th>Max (ms)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Write</td>
                            <td>${data.summary.mongodb.write.avg}</td>
                            <td>${data.summary.mongodb.write.min}</td>
                            <td>${data.summary.mongodb.write.max}</td>
                        </tr>
                        <tr>
                            <td>Read</td>
                            <td>${data.summary.mongodb.read.avg}</td>
                            <td>${data.summary.mongodb.read.min}</td>
                            <td>${data.summary.mongodb.read.max}</td>
                        </tr>
                        <tr>
                            <td>Search</td>
                            <td>${data.summary.mongodb.search.avg}</td>
                            <td>${data.summary.mongodb.search.min}</td>
                            <td>${data.summary.mongodb.search.max}</td>
                        </tr>
                    </tbody>
                </table>

                <h4>PostgreSQL</h4>
                <table class="performance-table">
                    <thead>
                        <tr>
                            <th>Operation</th>
                            <th>Avg (ms)</th>
                            <th>Min (ms)</th>
                            <th>Max (ms)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Write</td>
                            <td>${data.summary.postgres.write.avg}</td>
                            <td>${data.summary.postgres.write.min}</td>
                            <td>${data.summary.postgres.write.max}</td>
                        </tr>
                        <tr>
                            <td>Read</td>
                            <td>${data.summary.postgres.read.avg}</td>
                            <td>${data.summary.postgres.read.min}</td>
                            <td>${data.summary.postgres.read.max}</td>
                        </tr>
                        <tr>
                            <td>Search</td>
                            <td>${data.summary.postgres.search.avg}</td>
                            <td>${data.summary.postgres.search.min}</td>
                            <td>${data.summary.postgres.search.max}</td>
                        </tr>
                    </tbody>
                </table>

                <h4>OpenSearch</h4>
                <table class="performance-table">
                    <thead>
                        <tr>
                            <th>Operation</th>
                            <th>Avg (ms)</th>
                            <th>Min (ms)</th>
                            <th>Max (ms)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Write</td>
                            <td>${data.summary.opensearch.write.avg}</td>
                            <td>${data.summary.opensearch.write.min}</td>
                            <td>${data.summary.opensearch.write.max}</td>
                        </tr>
                        <tr>
                            <td>Read</td>
                            <td>${data.summary.opensearch.read.avg}</td>
                            <td>${data.summary.opensearch.read.min}</td>
                            <td>${data.summary.opensearch.read.max}</td>
                        </tr>
                        <tr>
                            <td>Search</td>
                            <td>${data.summary.opensearch.search.avg}</td>
                            <td>${data.summary.opensearch.search.min}</td>
                            <td>${data.summary.opensearch.search.max}</td>
                        </tr>
                    </tbody>
                </table>

                <h4>Memcache</h4>
                <table class="performance-table">
                    <thead>
                        <tr>
                            <th>Operation</th>
                            <th>Avg (ms)</th>
                            <th>Min (ms)</th>
                            <th>Max (ms)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Write</td>
                            <td>${data.summary.memcache.write.avg}</td>
                            <td>${data.summary.memcache.write.min}</td>
                            <td>${data.summary.memcache.write.max}</td>
                        </tr>
                        <tr>
                            <td>Read</td>
                            <td>${data.summary.memcache.read.avg}</td>
                            <td>${data.summary.memcache.read.min}</td>
                            <td>${data.summary.memcache.read.max}</td>
                        </tr>
                    </tbody>
                </table>
            `;
            resultBox.innerHTML = html;
        }
    } catch (error) {
        resultBox.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}

// Create user
async function createUser() {
    const db = document.getElementById('database').value;
    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const age = document.getElementById('userAge').value;
    const id = document.getElementById('userId').value;
    
    if (!name || !email || !age) {
        alert('Please fill in all required fields');
        return;
    }
    
    const resultBox = document.getElementById('crudResult');
    resultBox.innerHTML = '<div class="loading"></div> Creating user...';
    
    try {
        const body = { name, email, age };
        if (db === 'memcache') {
            if (!id) {
                alert('ID is required for Memcache');
                return;
            }
            body.id = id;
        }
        
        const response = await fetch(`${API_BASE}/${db}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        
        const data = await response.json();
        
        if (data.success) {
            resultBox.innerHTML = `
                <p class="success-message">✓ User created successfully!</p>
                <span class="duration-badge">${data.duration}</span>
                <pre>${JSON.stringify(data, null, 2)}</pre>
            `;
        } else {
            resultBox.innerHTML = `<p class="error-message">Error: ${data.error}</p>`;
        }
    } catch (error) {
        resultBox.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}

// Get all users
async function getUsers() {
    const db = document.getElementById('database').value;
    const resultBox = document.getElementById('crudResult');
    
    if (db === 'memcache') {
        alert('Memcache does not support listing all users. Use Get by ID instead.');
        return;
    }
    
    resultBox.innerHTML = '<div class="loading"></div> Fetching users...';
    
    try {
        const response = await fetch(`${API_BASE}/${db}/users`);
        const data = await response.json();
        
        if (data.success) {
            resultBox.innerHTML = `
                <p class="success-message">✓ Found ${data.count} users</p>
                <span class="duration-badge">${data.duration}</span>
                <pre>${JSON.stringify(data.users, null, 2)}</pre>
            `;
        } else {
            resultBox.innerHTML = `<p class="error-message">Error: ${data.error}</p>`;
        }
    } catch (error) {
        resultBox.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}

// Search users
async function searchUsers() {
    const db = document.getElementById('database').value;
    const query = document.getElementById('userName').value;
    
    if (!query) {
        alert('Please enter a search query in the Name field');
        return;
    }
    
    if (db === 'memcache') {
        alert('Memcache does not support search operations');
        return;
    }
    
    const resultBox = document.getElementById('crudResult');
    resultBox.innerHTML = '<div class="loading"></div> Searching...';
    
    try {
        const response = await fetch(`${API_BASE}/${db}/search?query=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.success) {
            resultBox.innerHTML = `
                <p class="success-message">✓ Found ${data.count} results</p>
                <span class="duration-badge">${data.duration}</span>
                <pre>${JSON.stringify(data.users, null, 2)}</pre>
            `;
        } else {
            resultBox.innerHTML = `<p class="error-message">Error: ${data.error}</p>`;
        }
    } catch (error) {
        resultBox.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}