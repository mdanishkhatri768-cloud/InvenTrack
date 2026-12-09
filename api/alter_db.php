<?php
require_once 'db.php';

try {
    $tables = ['stock_adjustments', 'sales', 'products', 'suppliers'];
    foreach ($tables as $table) {
        $stmt = $pdo->prepare("SHOW COLUMNS FROM `$table` LIKE 'user_id'");
        $stmt->execute();
        $exists = $stmt->fetch();
        
        if (!$exists) {
            $pdo->exec("ALTER TABLE `$table` ADD COLUMN `user_id` INT NOT NULL DEFAULT 1");
            echo "Added user_id to $table.<br>";
        } else {
            echo "user_id already exists in $table.<br>";
        }
    }
    
    // Add foreign keys (ignoring if they already exist, but mysql doesn't have ADD CONSTRAINT IF NOT EXISTS easily)
    // Actually, running setup.php will not add them if table exists. 
    // We just need the column to fix the SQL error.
    echo "Done checking and adding user_id column!";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
