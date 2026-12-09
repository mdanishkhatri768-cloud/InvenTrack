<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$userId = $_SERVER['HTTP_X_USER_ID'] ?? null;
$userRole = $_SERVER['HTTP_X_USER_ROLE'] ?? 'User';

if ($method !== 'GET') {
    sendJson(['error' => 'Method not allowed'], 405);
}

if (!$userId) {
    sendJson(['error' => 'User ID required'], 401);
}

try {
    // 1. KPI Data
    $kpi = [];
    
    // Total Products - Filter by user_id
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM products WHERE user_id = ?");
    $stmt->execute([$userId]);
    $result = $stmt->fetch() ?: [];
    $kpi['total_products'] = (int)($result['total'] ?? 0);

    // Low Stock Alerts - Filter by user_id
    $stmt = $pdo->prepare("SELECT COUNT(*) as low_stock FROM products WHERE user_id = ? AND stock <= reorder_level");
    $stmt->execute([$userId]);
    $result = $stmt->fetch() ?: [];
    $kpi['low_stock'] = (int)($result['low_stock'] ?? 0);

    // Total Sales & Revenue - Filter by user_id
    $stmt = $pdo->prepare("SELECT COUNT(*) as total_sales, SUM(amount) as revenue FROM sales WHERE user_id = ?");
    $stmt->execute([$userId]);
    $result = $stmt->fetch() ?: [];
    $kpi['total_sales'] = (int)($result['total_sales'] ?? 0);
    $kpi['total_revenue'] = (float)($result['revenue'] ?? 0);

    // 2. Monthly Revenue Chart Data (Last 6 months simplified) - Filter by user_id
    $stmt = $pdo->prepare("
        SELECT DATE_FORMAT(sale_date, '%Y-%m') as sale_month, SUM(amount) as total 
        FROM sales 
        WHERE user_id = ?
        GROUP BY sale_month 
        ORDER BY sale_month DESC LIMIT 6
    ");
    $stmt->execute([$userId]);
    $monthly_revenue = $stmt->fetchAll() ?: [];

    // 3. Stock by Category - Filter by user_id
    $stmt = $pdo->prepare("
        SELECT category, SUM(stock) as total_stock 
        FROM products 
        WHERE user_id = ?
        GROUP BY category
    ");
    $stmt->execute([$userId]);
    $stock_by_category = $stmt->fetchAll() ?: [];

    // 4. Low Stock Items List - Filter by user_id
    $stmt = $pdo->prepare("
        SELECT id, name, sku, stock, reorder_level 
        FROM products 
        WHERE user_id = ? AND stock <= reorder_level 
        ORDER BY stock ASC 
        LIMIT 5
    ");
    $stmt->execute([$userId]);
    $low_stock_items = $stmt->fetchAll() ?: [];

    // 5. Recent Sales - Filter by user_id
    $stmt = $pdo->prepare("
        SELECT s.id, s.qty, s.amount, s.sale_date, p.name as product_name
        FROM sales s
        JOIN products p ON s.product_id = p.id
        WHERE s.user_id = ?
        ORDER BY s.id DESC
        LIMIT 5
    ");
    $stmt->execute([$userId]);
    $recent_sales = $stmt->fetchAll() ?: [];

    sendJson([
        'kpi' => $kpi,
        'charts' => [
            'revenue' => $monthly_revenue,
            'category_stock' => $stock_by_category
        ],
        'lists' => [
            'low_stock' => $low_stock_items,
            'recent_sales' => $recent_sales
        ]
    ]);

} catch (PDOException $e) {
    error_log('Dashboard PDO Error: ' . $e->getMessage() . ' on line ' . $e->getLine());
    sendJson(['error' => 'Database error: ' . $e->getMessage() . ' at line ' . $e->getLine()], 500);
} catch (Exception $e) {
    error_log('Dashboard Exception: ' . $e->getMessage() . ' on line ' . $e->getLine());
    sendJson(['error' => 'Error: ' . $e->getMessage() . ' at line ' . $e->getLine()], 500);
}
?>
