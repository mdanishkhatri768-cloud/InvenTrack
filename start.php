<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inventory Management System - Home</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Inter', Arial, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .container { max-width: 800px; width: 100%; }
        .header {
            text-align: center;
            color: white;
            margin-bottom: 40px;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header p {
            font-size: 1.1em;
            opacity: 0.9;
        }
        .cards-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        .card {
            background: white;
            border-radius: 12px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            transition: transform 0.3s, box-shadow 0.3s;
        }
        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        }
        .card h2 {
            color: #333;
            margin-bottom: 10px;
            font-size: 1.3em;
        }
        .card p {
            color: #666;
            font-size: 0.95em;
            margin-bottom: 15px;
            line-height: 1.5;
        }
        .card-badge {
            display: inline-block;
            background: #f0f0f0;
            color: #667eea;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.85em;
            margin-bottom: 15px;
            font-weight: 600;
        }
        .btn-group {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }
        .btn {
            flex: 1;
            min-width: 100px;
            padding: 10px 20px;
            border: none;
            border-radius: 6px;
            font-size: 0.95em;
            cursor: pointer;
            transition: all 0.3s;
            text-decoration: none;
            text-align: center;
            display: inline-block;
            font-weight: 600;
        }
        .btn-primary {
            background: #667eea;
            color: white;
        }
        .btn-primary:hover {
            background: #5568d3;
        }
        .btn-secondary {
            background: #f0f0f0;
            color: #667eea;
            border: 1px solid #ddd;
        }
        .btn-secondary:hover {
            background: #e8e8e8;
        }
        .btn-danger {
            background: #f39c12;
            color: white;
        }
        .btn-danger:hover {
            background: #e67e22;
        }
        .info-box {
            background: rgba(255,255,255,0.95);
            border-radius: 12px;
            padding: 25px;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        .info-box h3 {
            color: #333;
            margin-bottom: 10px;
        }
        .info-box p {
            color: #666;
            font-size: 0.95em;
        }
        .status-badge {
            display: inline-block;
            background: #27ae60;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-weight: 600;
            margin-top: 10px;
        }
        .status-badge.error {
            background: #e74c3c;
        }
        .credentials {
            background: #f9f9f9;
            border-left: 4px solid #667eea;
            padding: 15px;
            border-radius: 4px;
            margin-top: 15px;
            font-family: 'Courier New', monospace;
        }
        .credentials strong {
            color: #333;
        }
        .feature-list {
            list-style: none;
            margin-top: 15px;
        }
        .feature-list li {
            padding: 6px 0;
            color: #666;
            font-size: 0.9em;
        }
        .feature-list li:before {
            content: "✓ ";
            color: #27ae60;
            font-weight: bold;
            margin-right: 8px;
        }
        @media (max-width: 600px) {
            .header h1 { font-size: 1.8em; }
            .cards-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📦 InvenTrack</h1>
            <p>Inventory Management System - Get Started</p>
        </div>

        <div class="cards-grid">
            <!-- Main Application Card -->
            <div class="card">
                <div class="card-badge">START HERE</div>
                <h2>📊 Go to Application</h2>
                <p>Open the main inventory management dashboard. Login with your credentials to manage products, suppliers, and sales.</p>
                <ul class="feature-list">
                    <li>Real-time dashboard</li>
                    <li>Product management</li>
                    <li>Sales tracking</li>
                    <li>Inventory control</li>
                </ul>
                <div class="btn-group" style="margin-top: 15px;">
                    <a href="index.php" class="btn btn-primary">Open Application →</a>
                </div>
            </div>

            <!-- Verification Card -->
            <div class="card">
                <div class="card-badge">SETUP</div>
                <h2>✅ System Verification</h2>
                <p>Check if everything is configured correctly. Run automatic database setup if needed.</p>
                <ul class="feature-list">
                    <li>Database connectivity</li>
                    <li>Table verification</li>
                    <li>Auto-setup available</li>
                    <li>System status check</li>
                </ul>
                <div class="btn-group" style="margin-top: 15px;">
                    <a href="verify_system.php" class="btn btn-primary">Verify System →</a>
                </div>
            </div>

            <!-- Testing Card -->
            <div class="card">
                <div class="card-badge">DEBUG</div>
                <h2>🧪 Quick Test</h2>
                <p>Test individual system components. Verify database, login, and API endpoints.</p>
                <ul class="feature-list">
                    <li>Database status test</li>
                    <li>Login verification</li>
                    <li>API endpoint testing</li>
                    <li>User registration test</li>
                </ul>
                <div class="btn-group" style="margin-top: 15px;">
                    <a href="test.php" class="btn btn-primary">Run Tests →</a>
                </div>
            </div>

            <!-- Documentation Card -->
            <div class="card">
                <div class="card-badge">DOCS</div>
                <h2>📖 Documentation</h2>
                <p>Read the complete setup guide and troubleshooting instructions.</p>
                <ul class="feature-list">
                    <li>Setup instructions</li>
                    <li>API documentation</li>
                    <li>Troubleshooting guide</li>
                    <li>File structure info</li>
                </ul>
                <div class="btn-group" style="margin-top: 15px;">
                    <a href="SETUP_GUIDE.md" class="btn btn-secondary" download>Download Guide</a>
                </div>
            </div>

            <!-- Fix Summary Card -->
            <div class="card">
                <div class="card-badge">INFO</div>
                <h2>📋 Fix Summary</h2>
                <p>See all the fixes and improvements made to the system.</p>
                <ul class="feature-list">
                    <li>Admin data isolation</li>
                    <li>Error handling fixes</li>
                    <li>API improvements</li>
                    <li>Security enhancements</li>
                </ul>
                <div class="btn-group" style="margin-top: 15px;">
                    <a href="COMPLETE_FIX_SUMMARY.txt" class="btn btn-secondary" download>View Summary</a>
                </div>
            </div>

            <!-- Quick Reference Card -->
            <div class="card">
                <div class="card-badge">REFERENCE</div>
                <h2>🔑 Default Credentials</h2>
                <div class="credentials">
                    <strong>Username:</strong> admin<br>
                    <strong>Password:</strong> admin123<br>
                    <strong>Role:</strong> Admin
                </div>
                <p style="margin-top: 15px; color: #666; font-size: 0.9em;">
                    Use these credentials to login for the first time. You can change the password after login.
                </p>
            </div>
        </div>

        <!-- Info Box -->
        <div class="info-box">
            <h3>✨ What's Working</h3>
            <p>All critical issues have been fixed and tested. The system is ready for use.</p>
            <div class="status-badge">✓ System Ready</div>
            <div style="margin-top: 20px; text-align: left; display: inline-block; color: #666; font-size: 0.9em;">
                <strong>Fixed Issues:</strong><br>
                ✓ Admin data isolation<br>
                ✓ Database schema<br>
                ✓ Error handling<br>
                ✓ API security<br>
                ✓ Debug console<br>
                ✓ System verification
            </div>
        </div>
    </div>
</body>
</html>
