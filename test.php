<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quick Test - Inventory Management</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', Arial, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; }
        .card { background: white; padding: 20px; margin-bottom: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        h1 { color: #333; margin-bottom: 20px; }
        button { background: #3498db; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin: 5px; }
        button:hover { background: #2980b9; }
        pre { background: #f9f9f9; padding: 10px; border-radius: 4px; overflow-x: auto; }
        .success { color: #27ae60; }
        .error { color: #e74c3c; }
        .loading { color: #f39c12; }
        .test-result { margin: 10px 0; padding: 10px; border-left: 3px solid #bbb; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 Quick Test - Inventory Management</h1>
        
        <div class="card">
            <h2>System Tests</h2>
            <button onclick="testStatus()">Test Database Status</button>
            <button onclick="testLogin()">Test Login</button>
            <button onclick="testAuth()">Test Auth Registration</button>
            <button onclick="clearTests()">Clear Results</button>
            <div id="results"></div>
        </div>
        
        <div class="card">
            <h2>Information</h2>
            <p>Default Credentials: <strong>admin / admin123</strong></p>
            <p><a href="verify_system.php" style="color: #3498db;">Go to System Verification</a></p>
            <p><a href="index.php" style="color: #3498db;">Go to Application</a></p>
        </div>
    </div>

    <script>
        const resultsDiv = document.getElementById('results');

        function log(message, type = 'info') {
            const div = document.createElement('div');
            div.className = 'test-result';
            
            if (type === 'success') {
                div.innerHTML = `<span class="success">✓ ${message}</span>`;
                div.style.borderColor = '#27ae60';
            } else if (type === 'error') {
                div.innerHTML = `<span class="error">✗ ${message}</span>`;
                div.style.borderColor = '#e74c3c';
            } else if (type === 'loading') {
                div.innerHTML = `<span class="loading">⟳ ${message}</span>`;
                div.style.borderColor = '#f39c12';
            } else {
                div.innerHTML = `<span>${message}</span>`;
            }
            
            resultsDiv.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearTests() {
            resultsDiv.innerHTML = '';
        }

        async function testStatus() {
            log('Testing database status...', 'loading');
            try {
                const res = await fetch('api/status.php');
                const data = await res.json();
                
                if (data.status === 'ok') {
                    log(`Database Status: ${data.database}`, 'success');
                    log(`Timestamp: ${data.timestamp}`, 'success');
                    
                    if (data.tables) {
                        log(`Tables found: ${data.tables.join(', ')}`, 'success');
                    }
                    
                    if (data.table_counts) {
                        Object.keys(data.table_counts).forEach(table => {
                            const count = data.table_counts[table];
                            log(`${table}: ${count} rows`, 'success');
                        });
                    }
                } else {
                    log(`Database error: ${data.error || 'Unknown'}`, 'error');
                }
            } catch (e) {
                log(`Test failed: ${e.message}`, 'error');
            }
        }

        async function testLogin() {
            log('Testing login...', 'loading');
            try {
                const res = await fetch('api/auth.php?action=login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: 'admin', password: 'admin123' })
                });
                
                const data = await res.json();
                
                if (data.success && data.user) {
                    log(`Login successful for user: ${data.user.name} (${data.user.role})`, 'success');
                    log(`User ID: ${data.user.id}`, 'success');
                    localStorage.setItem('inv_user', JSON.stringify(data.user));
                    log('Stored in localStorage', 'success');
                } else {
                    log(`Login failed: ${data.error || 'Unknown error'}`, 'error');
                }
            } catch (e) {
                log(`Test failed: ${e.message}`, 'error');
            }
        }

        async function testAuth() {
            log('Testing registration...', 'loading');
            const timestamp = Date.now();
            try {
                const res = await fetch('api/auth.php?action=register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: `Test User ${timestamp}`,
                        username: `testuser${timestamp}`,
                        email: `test${timestamp}@example.com`,
                        password: 'password123'
                    })
                });
                
                const data = await res.json();
                
                if (data.success) {
                    log(`Registration successful`, 'success');
                    log(`Message: ${data.message}`, 'success');
                } else {
                    log(`Registration failed: ${data.error || 'Unknown error'}`, 'error');
                }
            } catch (e) {
                log(`Test failed: ${e.message}`, 'error');
            }
        }
    </script>
</body>
</html>
