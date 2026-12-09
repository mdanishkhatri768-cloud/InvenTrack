<?php
// api/status.php - Health check endpoint

require_once 'db.php';

header('Content-Type: application/json');

$status = [
    'status' => 'ok',
    'database' => 'unknown',
    'tables' => [],
    'timestamp' => date('Y-m-d H:i:s')
];

try {
    // Test database connection
    $stmt = $pdo->query("SELECT 1");
    $status['database'] = 'connected';
    
    // Check tables
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $status['tables'] = $tables;
    
    // Get table row counts
    $counts = [];
    foreach (['users', 'products', 'suppliers', 'sales', 'stock_adjustments'] as $table) {
        try {
            $stmt = $pdo->query("SELECT COUNT(*) as count FROM $table");
            $result = $stmt->fetch();
            $counts[$table] = $result['count'] ?? 0;
        } catch (Exception $e) {
            $counts[$table] = 'error';
        }
    }
    $status['table_counts'] = $counts;
    
    http_response_code(200);
} catch (PDOException $e) {
    $status['status'] = 'error';
    $status['database'] = 'connection_failed';
    $status['error'] = $e->getMessage();
    http_response_code(500);
}

echo json_encode($status, JSON_PRETTY_PRINT);
?>
