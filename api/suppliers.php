<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$userId = $_SERVER['HTTP_X_USER_ID'] ?? null;
$userRole = $_SERVER['HTTP_X_USER_ROLE'] ?? 'User';

switch ($method) {
    case 'GET':
        // Read suppliers
        if (!$userId) {
            sendJson(['error' => 'User ID required'], 401);
        }
        
        $search = $_GET['search'] ?? '';

        $sql = "SELECT * FROM suppliers WHERE user_id = ?";
        $params = [$userId];

        if ($search) {
            $sql .= " AND (name LIKE ? OR contact LIKE ? OR email LIKE ?)";
            $params[] = "%$search%";
            $params[] = "%$search%";
            $params[] = "%$search%";
        }
        
        $sql .= " ORDER BY id DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $suppliers = $stmt->fetchAll();
        
        sendJson(['data' => $suppliers]);
        break;

    case 'POST':
        // Create supplier
        $input = json_decode(file_get_contents('php://input'), true);
        
        try {
            $stmt = $pdo->prepare("INSERT INTO suppliers (name, contact, email, phone, country, category, address, user_id) 
                                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['name'],
                $input['contact'],
                $input['email'],
                $input['phone'] ?? '',
                $input['country'] ?? '',
                $input['category'] ?? '',
                $input['address'] ?? '',
                $userId
            ]);
            sendJson(['success' => true, 'id' => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            sendJson(['error' => $e->getMessage()], 400);
        }
        break;

    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!isset($input['id'])) sendJson(['error' => 'Supplier ID required'], 400);
        
        try {
            // Verify supplier belongs to user
            $stmt = $pdo->prepare("SELECT user_id FROM suppliers WHERE id = ?");
            $stmt->execute([$input['id']]);
            $supplier = $stmt->fetch();
            
            if (!$supplier || $supplier['user_id'] !== (int)$userId) {
                sendJson(['error' => 'Unauthorized'], 403);
            }
            
            $stmt = $pdo->prepare("UPDATE suppliers SET name=?, contact=?, email=?, phone=?, country=?, category=?, address=? WHERE id=?");
            $stmt->execute([
                $input['name'],
                $input['contact'],
                $input['email'],
                $input['phone'] ?? '',
                $input['country'] ?? '',
                $input['category'] ?? '',
                $input['address'] ?? '',
                $input['id']
            ]);
            sendJson(['success' => true]);
        } catch (PDOException $e) {
            sendJson(['error' => $e->getMessage()], 400);
        }
        break;

    case 'DELETE':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!isset($input['id'])) sendJson(['error' => 'Supplier ID required'], 400);
        
        try {
            // Verify supplier belongs to user
            $stmt = $pdo->prepare("SELECT user_id FROM suppliers WHERE id = ?");
            $stmt->execute([$input['id']]);
            $supplier = $stmt->fetch();
            
            if (!$supplier || $supplier['user_id'] !== (int)$userId) {
                sendJson(['error' => 'Unauthorized'], 403);
            }
            
            $stmt = $pdo->prepare("DELETE FROM suppliers WHERE id=?");
            $stmt->execute([$input['id']]);
            sendJson(['success' => true]);
        } catch (PDOException $e) {
            sendJson(['error' => $e->getMessage()], 400);
        }
        break;

    default:
        sendJson(['error' => 'Method not allowed'], 405);
}
?>
