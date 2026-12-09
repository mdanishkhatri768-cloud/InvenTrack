<?php
require_once 'db.php';
try {
    $tables = ['stock_adjustments', 'sales', 'products', 'suppliers'];
    foreach ($tables as $table) {
        $pdo->exec("UPDATE `$table` SET `user_id` = 1 WHERE `user_id` IS NULL OR `user_id` = 0");
    }
    echo "Updated user_id to 1 successfully.";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
