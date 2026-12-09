<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$userId = $_SERVER['HTTP_X_USER_ID'] ?? null;
$userRole = $_SERVER['HTTP_X_USER_ROLE'] ?? 'User';

switch ($method) {
    case 'GET':
        // Read products
        if (!$userId) {
            sendJson(['error' => 'User ID required'], 401);
        }
        
        $search = $_GET['search'] ?? '';
        $category = $_GET['category'] ?? '';

        $sql = "SELECT p.*, s.name as supplier_name 
                FROM products p 
                LEFT JOIN suppliers s ON p.supplier_id = s.id 
                WHERE p.user_id = ?";
        $params = [$userId];

        if ($search) {
            $sql .= " AND (p.name LIKE ? OR p.sku LIKE ?)";
            $params[] = "%$search%";
            $params[] = "%$search%";
        }
        if ($category) {
            $sql .= " AND p.category = ?";
            $params[] = $category;
        }
        
        $sql .= " ORDER BY p.id DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $products = $stmt->fetchAll();
        
        sendJson(['data' => $products]);
        break;

    case 'POST':
        // Create product
        $input = json_decode(file_get_contents('php://input'), true);
        
        try {
            $stmt = $pdo->prepare("INSERT INTO products (sku, name, category, price, stock, reorder_level, supplier_id, description, user_id) 
                                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['sku'],
                $input['name'],
                $input['category'],
                $input['price'],
                $input['stock'],
                $input['reorder_level'],
                empty($input['supplier_id']) ? null : $input['supplier_id'],
                $input['description'] ?? '',
                $userId
            ]);
            sendJson(['success' => true, 'id' => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            sendJson(['error' => $e->getMessage()], 400);
        }
        break;

    case 'PUT':
        // Update product (Note: standard PHP doesn't populate $_POST for PUT)
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['id'])) {
            sendJson(['error' => 'Product ID required'], 400);
        }
        
        try {
            // Verify product belongs to user
            $stmt = $pdo->prepare("SELECT user_id FROM products WHERE id = ?");
            $stmt->execute([$input['id']]);
            $product = $stmt->fetch();
            
            if (!$product || $product['user_id'] !== (int)$userId) {
                sendJson(['error' => 'Unauthorized'], 403);
            }
            
            $stmt = $pdo->prepare("UPDATE products SET sku=?, name=?, category=?, price=?, stock=?, reorder_level=?, supplier_id=?, description=? WHERE id=?");
            $stmt->execute([
                $input['sku'],
                $input['name'],
                $input['category'],
                $input['price'],
                $input['stock'],
                $input['reorder_level'],
                empty($input['supplier_id']) ? null : $input['supplier_id'],
                $input['description'] ?? '',
                $input['id']
            ]);
            sendJson(['success' => true]);
        } catch (PDOException $e) {
            sendJson(['error' => $e->getMessage()], 400);
        }
        break;

    case 'DELETE':
        // Delete product
        $input = json_decode(file_get_contents('php://input'), true);
        if (!isset($input['id'])) {
            sendJson(['error' => 'Product ID required'], 400);
        }
        
        try {
            // Verify product belongs to user
            $stmt = $pdo->prepare("SELECT user_id FROM products WHERE id = ?");
            $stmt->execute([$input['id']]);
            $product = $stmt->fetch();
            
            if (!$product || $product['user_id'] !== (int)$userId) {
                sendJson(['error' => 'Unauthorized'], 403);
            }
            
            $stmt = $pdo->prepare("DELETE FROM products WHERE id=?");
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
