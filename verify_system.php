<?php
// verify_system.php - System verification and troubleshooting

session_start();

$host = '127.0.0.1';
$db   = 'inventory_system';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$pdo = null;
$errors = [];
$warnings = [];
$success = [];

// 1. Check PHP version
if (version_compare(PHP_VERSION, '7.0.0', '>=')) {
    $success[] = 'PHP version: ' . PHP_VERSION;
} else {
    $errors[] = 'PHP 7.0+ required. Current: ' . PHP_VERSION;
}

// 2. Check required extensions
$required_extensions = ['pdo', 'pdo_mysql', 'json'];
foreach ($required_extensions as $ext) {
    if (extension_loaded($ext)) {
        $success[] = "Extension loaded: $ext";
    } else {
        $errors[] = "Missing extension: $ext";
    }
}

// 3. Try to connect to database
try {
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    $success[] = 'Database connection successful';
    
    // 4. Check tables
    $stmt = $pdo->query("SHOW TABLES FROM $db");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $required_tables = ['users', 'products', 'suppliers', 'sales', 'stock_adjustments'];
    foreach ($required_tables as $table) {
        if (in_array($table, $tables)) {
            $stmt = $pdo->query("SELECT COUNT(*) as count FROM $table");
            $result = $stmt->fetch();
            $count = $result['count'] ?? 0;
            $success[] = "Table '$table' exists with $count rows";
        } else {
            $warnings[] = "Missing table: $table - RUN SETUP";
        }
    }
    
    // 5. Check admin user
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM users WHERE username = ?");
    $stmt->execute(['admin']);
    $result = $stmt->fetch();
    if ($result['count'] > 0) {
        $success[] = 'Admin user exists';
    } else {
        $warnings[] = 'Admin user not found - RUN SETUP';
    }
    
} catch (PDOException $e) {
    $errors[] = 'Database connection failed: ' . $e->getMessage();
}

// 6. Check API endpoints
$api_files = ['auth.php', 'dashboard.php', 'products.php', 'suppliers.php', 'sales.php', 'inventory.php', 'db.php'];
foreach ($api_files as $file) {
    if (file_exists(__DIR__ . '/api/' . $file)) {
        $success[] = "API file exists: $file";
    } else {
        $errors[] = "Missing API file: $file";
    }
}

// 7. Check main app files
$app_files = ['index.php', 'app.js', 'style.css', 'schema.sql'];
foreach ($app_files as $file) {
    if (file_exists(__DIR__ . '/' . $file)) {
        $success[] = "App file exists: $file";
    } else {
        $errors[] = "Missing app file: $file";
    }
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>System Verification - Inventory Management</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; }
        h1 { color: #333; margin-bottom: 20px; }
        .section { background: white; padding: 20px; margin-bottom: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .section h2 { color: #666; font-size: 14px; text-transform: uppercase; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px; }
        .item { padding: 8px 0; font-size: 14px; }
        .success { color: #27ae60; }
        .error { color: #e74c3c; font-weight: bold; }
        .warning { color: #f39c12; }
        .action-btn { background: #3498db; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; margin-top: 10px; }
        .action-btn:hover { background: #2980b9; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 System Verification - Inventory Management</h1>
        
        <div class="section">
            <h2>✅ Success</h2>
            <?php foreach ($success as $msg): ?>
                <div class="item success">✓ <?php echo htmlspecialchars($msg); ?></div>
            <?php endforeach; ?>
        </div>
        
        <?php if (!empty($warnings)): ?>
        <div class="section">
            <h2>⚠️ Warnings</h2>
            <?php foreach ($warnings as $msg): ?>
                <div class="item warning">⚠ <?php echo htmlspecialchars($msg); ?></div>
            <?php endforeach; ?>
            <form method="POST" action="api/setup.php">
                <button type="submit" class="action-btn">Run Database Setup</button>
            </form>
        </div>
        <?php endif; ?>
        
        <?php if (!empty($errors)): ?>
        <div class="section">
            <h2>❌ Errors</h2>
            <?php foreach ($errors as $msg): ?>
                <div class="item error">✗ <?php echo htmlspecialchars($msg); ?></div>
            <?php endforeach; ?>
        </div>
        <?php endif; ?>
        
        <div class="section">
            <h2>🚀 Next Steps</h2>
            <div class="item">
                1. Review the status above<br>
                2. If warnings appear, click "Run Database Setup"<br>
                3. Login with: admin / admin123<br>
                4. <a href="index.php">Go to Application</a>
            </div>
        </div>
    </div>
</body>
</html>
