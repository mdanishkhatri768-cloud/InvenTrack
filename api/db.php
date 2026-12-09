<?php
// api/db.php

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 0);

$host = '127.0.0.1';
$db   = 'inventory_system'; // The database name we created in MySQL
$user = 'root';             // Default XAMPP username
$pass = '';                 // Default XAMPP password (empty)
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    header('Content-Type: application/json');
    http_response_code(500);
    die(json_encode(['error' => 'MySQL Connection failed: ' . $e->getMessage()]));
}

// Utility function to send JSON response
function sendJson($data, $statusCode = 200) {
    // Set CORS and JSON headers
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-User-Id, X-User-Role');
    header('Content-Type: application/json; charset=utf-8');
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}

// Handle OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-User-Id, X-User-Role');
    http_response_code(200);
    exit;
}
?>
