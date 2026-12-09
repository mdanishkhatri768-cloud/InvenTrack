<?php
require_once 'db.php';
$stmt = $pdo->query("SELECT * FROM products");
$products = $stmt->fetchAll();
$stmt = $pdo->query("SELECT * FROM sales");
$sales = $stmt->fetchAll();
sendJson(['products' => $products, 'sales' => $sales]);
?>
