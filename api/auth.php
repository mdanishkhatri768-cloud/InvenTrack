<?php
// api/auth.php
require_once 'db.php';

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    if ($action === 'register') {
        $name = trim($input['name'] ?? '');
        $username = trim($input['username'] ?? '');
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';

        if (empty($name) || empty($username) || empty($email) || empty($password)) {
            sendJson(['error' => 'All fields are required.'], 400);
        }

        // Check if username or email exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
        $stmt->execute([$username, $email]);
        if ($stmt->fetch()) {
            sendJson(['error' => 'Username or email already exists.'], 409);
        }

        $password_hash = password_hash($password, PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("INSERT INTO users (name, username, email, password_hash) VALUES (?, ?, ?, ?)");
        try {
            $stmt->execute([$name, $username, $email, $password_hash]);
            sendJson(['success' => true, 'message' => 'Registration successful.']);
        } catch (\PDOException $e) {
            sendJson(['error' => 'Registration failed: ' . $e->getMessage()], 500);
        }
    } 
    elseif ($action === 'login') {
        $username = trim($input['username'] ?? '');
        $password = $input['password'] ?? '';

        if (empty($username) || empty($password)) {
            sendJson(['error' => 'Username and password are required.'], 400);
        }

        $stmt = $pdo->prepare("SELECT id, name, username, email, password_hash, role FROM users WHERE username = ? OR email = ?");
        $stmt->execute([$username, $username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            unset($user['password_hash']); // Don't send the hash back
            sendJson(['success' => true, 'user' => $user]);
        } else {
            sendJson(['error' => 'Invalid credentials.'], 401);
        }
    } else {
        sendJson(['error' => 'Invalid action.'], 400);
    }
} else {
    sendJson(['error' => 'Method not allowed.'], 405);
}
