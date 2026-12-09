<?php
// api/setup.php - Initialize database schema

require_once 'db.php';

// Read and execute schema.sql
$schemaFile = __DIR__ . '/../schema.sql';

if (!file_exists($schemaFile)) {
    sendJson(['error' => 'schema.sql not found'], 500);
    exit;
}

try {
    $sql = file_get_contents($schemaFile);
    $pdo->exec($sql);
    
    // Verify tables exist
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    sendJson([
        'status' => 'success',
        'message' => 'Database initialized successfully',
        'tables' => $tables
    ]);
} catch (PDOException $e) {
    sendJson(['error' => 'Database error: ' . $e->getMessage()], 500);
}
?>
