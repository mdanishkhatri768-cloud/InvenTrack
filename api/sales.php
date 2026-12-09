<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$userId = $_SERVER['HTTP_X_USER_ID'] ?? null;
$userRole = $_SERVER['HTTP_X_USER_ROLE'] ?? 'User';

switch ($method) {
    case 'GET':
        // Read sales
        if (!$userId) {
            sendJson(['error' => 'User ID required'], 401);
        }
        
        $search = $_GET['search'] ?? '';
        $date = $_GET['date'] ?? '';

        $sql = "SELECT s.*, p.name as product_name, p.sku 
                FROM sales s 
                JOIN products p ON s.product_id = p.id 
                WHERE s.user_id = ?";
        $params = [$userId];

        if ($search) {
            $sql .= " AND (s.customer LIKE ? OR p.name LIKE ?)";
            $params[] = "%$search%";
            $params[] = "%$search%";
        }
        if ($date) {
            // Basic date filter (assumes YYYY-MM-DD format in DB)
            $sql .= " AND s.sale_date LIKE ?";
            $params[] = "%$date%";
        }
        
        $sql .= " ORDER BY s.id DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $sales = $stmt->fetchAll();
        
        sendJson(['data' => $sales]);
        break;

    case 'POST':
        // Record sale
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$userId) {
            sendJson(['error' => 'User ID required'], 401);
        }
        
        try {
            $pdo->beginTransaction();

            // 1. Get product price and current stock
            // Must ensure the product belongs to the user
            $productQuery = "SELECT id, price, stock, user_id FROM products WHERE id=? AND user_id=?";
            $productParams = [$input['product_id'], $userId];

            $stmt = $pdo->prepare($productQuery);
            $stmt->execute($productParams);
            $product = $stmt->fetch();

            if (!$product) {
                throw new Exception("Product not found or unauthorized");
            }
            if ($product['stock'] < $input['qty']) {
                throw new Exception("Insufficient stock");
            }

            $amount = $product['price'] * $input['qty'];

            // 2. Insert sale
            $stmt = $pdo->prepare("INSERT INTO sales (product_id, customer, qty, amount, sale_date, notes, user_id) 
                                   VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['product_id'],
                $input['customer'],
                $input['qty'],
                $amount,
                $input['sale_date'],
                $input['notes'] ?? '',
                $userId
            ]);
            $saleId = $pdo->lastInsertId();

            // 3. Update stock
            $stmt = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id=?");
            $stmt->execute([$input['qty'], $input['product_id']]);

            // 4. Log stock adjustment
            $stmt = $pdo->prepare("INSERT INTO stock_adjustments (product_id, qty_change, type, reason, date, user_id) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([$input['product_id'], $input['qty'], 'remove', 'Sale to ' . $input['customer'], $input['sale_date'], $userId]);

            $pdo->commit();
            sendJson(['success' => true, 'id' => $saleId]);
        } catch (Exception $e) {
            $pdo->rollBack();
            error_log('Sales Error: ' . $e->getMessage());
            sendJson(['error' => $e->getMessage()], 500);
        }
        break;

    default:
        sendJson(['error' => 'Method not allowed'], 405);
}
?>
