<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$userId = $_SERVER['HTTP_X_USER_ID'] ?? null;
$userRole = $_SERVER['HTTP_X_USER_ROLE'] ?? 'User';

switch ($method) {
    case 'POST':
        // Adjust stock
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$userId) {
            sendJson(['error' => 'User ID required'], 401);
        }
        
        if (!isset($input['product_id']) || !isset($input['qty']) || !isset($input['type'])) {
            sendJson(['error' => 'Missing required fields'], 400);
        }

        try {
            $pdo->beginTransaction();

            $qty = (int)$input['qty'];
            $type = $input['type']; // 'add' or 'remove'
            $date = date('Y-m-d H:i:s');
            
            // Make sure product belongs to user
            $productQuery = "SELECT id, stock, user_id FROM products WHERE id=? AND user_id=?";
            $productParams = [$input['product_id'], $userId];

            $stmt = $pdo->prepare($productQuery);
            $stmt->execute($productParams);
            $product = $stmt->fetch();

            if (!$product) {
                throw new Exception("Product not found or unauthorized.");
            }

            // Check current stock for remove
            if ($type === 'remove') {
                if ($product['stock'] < $qty) {
                    throw new Exception("Cannot remove more stock than available.");
                }
                $updateSql = "UPDATE products SET stock = stock - ? WHERE id=?";
            } else {
                $updateSql = "UPDATE products SET stock = stock + ? WHERE id=?";
            }

            // Update product stock
            $stmt = $pdo->prepare($updateSql);
            $stmt->execute([$qty, $input['product_id']]);

            // Log adjustment
            $stmt = $pdo->prepare("INSERT INTO stock_adjustments (product_id, qty_change, type, reason, date, user_id) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([$input['product_id'], $qty, $type, $input['reason'] ?? '', $date, $userId]);

            $pdo->commit();
            sendJson(['success' => true]);
        } catch (Exception $e) {
            $pdo->rollBack();
            sendJson(['error' => $e->getMessage()], 400);
        }
        break;

    default:
        sendJson(['error' => 'Method not allowed'], 405);
}
?>
