<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

// Sales figures for the last 7, 30, 90 or 365 days, compared with the same number of days before that.
// Cancelled and refunded orders and items do not count.
try {
    if (!(new Auth())->verifyAdmin()) {
        Response::unauthorized('Admin access required');
    }
    
    $days = (int)($_GET['days'] ?? 30);
    if (!in_array($days, [7, 30, 90, 365], true)) {
        Response::error('Days must be 7, 30, 90 or 365', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // The database decides what today is, because it also wrote the order dates
    $today = new DateTimeImmutable($db->query("SELECT CURRENT_DATE")->fetchColumn());
    $from = $today->modify('-' . ($days - 1) . ' days');
    $previousFrom = $from->modify("-$days days");
    
    $stmt = $db->prepare("
        SELECT DATE(created_at) as day, COUNT(*) as orders, COUNT(DISTINCT customer_id) as customers, SUM(total_amount) as revenue
        FROM orders
        WHERE created_at >= :from_date AND status NOT IN ('UNPAID', 'CANCELLED', 'REFUNDED')
        GROUP BY DATE(created_at)
    ");
    $stmt->execute(['from_date' => $previousFrom->format('Y-m-d')]);
    $byDay = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), null, 'day');
    
    // Days for a month, weeks for a quarter, months for a year
    $step = $days <= 30 ? 1 : ($days === 90 ? 7 : 30);
    $current = ['revenue' => 0, 'orders' => 0];
    $previous = $current;
    $series = [];
    
    for ($i = 0; $i < $days; $i++) {
        $row = $byDay[$from->modify("+$i days")->format('Y-m-d')] ?? ['orders' => 0, 'customers' => 0, 'revenue' => 0];
        $bucket = intdiv($i, $step);
        $series[$bucket] = $series[$bucket] ?? [
            'date' => $from->modify("+$i days")->format('Y-m-d'), 'revenue' => 0, 'orders' => 0
        ];
        $series[$bucket]['revenue'] = round($series[$bucket]['revenue'] + $row['revenue'], 2);
        $series[$bucket]['orders'] += (int)$row['orders'];
        $current['revenue'] += $row['revenue'];
        $current['orders'] += $row['orders'];
        
        $row = $byDay[$previousFrom->modify("+$i days")->format('Y-m-d')] ?? null;
        $previous['revenue'] += $row['revenue'] ?? 0;
        $previous['orders'] += $row['orders'] ?? 0;
    }
    
    $average = function ($period) {
        return $period['orders'] ? round($period['revenue'] / $period['orders'], 2) : 0;
    };
    // Without earlier sales there is nothing to compare with
    $growth = function ($now, $before) {
        return $before > 0 ? round(($now - $before) / $before * 100, 1) : null;
    };
    
    $newCustomers = $db->prepare("SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER' AND created_at >= :from_date AND created_at < :to_date");
    $newCustomers->execute(['from_date' => $from->format('Y-m-d'), 'to_date' => $today->modify('+1 day')->format('Y-m-d')]);
    $new = (int)$newCustomers->fetchColumn();
    $newCustomers->execute(['from_date' => $previousFrom->format('Y-m-d'), 'to_date' => $from->format('Y-m-d')]);
    $newBefore = (int)$newCustomers->fetchColumn();
    
    // Ordered in this period and had at least one earlier order as well
    $stmt = $db->prepare("
        SELECT COUNT(DISTINCT o.customer_id) FROM orders o
        WHERE o.created_at >= :from_date AND o.status NOT IN ('UNPAID', 'CANCELLED', 'REFUNDED')
          AND EXISTS (SELECT 1 FROM orders e WHERE e.customer_id = o.customer_id AND e.order_id < o.order_id
                      AND e.status NOT IN ('UNPAID', 'CANCELLED', 'REFUNDED'))
    ");
    $stmt->execute(['from_date' => $from->format('Y-m-d')]);
    $returning = (int)$stmt->fetchColumn();
    
    $lifetime = $db->query("SELECT COALESCE(SUM(total_amount), 0) / NULLIF(COUNT(DISTINCT customer_id), 0) FROM orders
                            WHERE customer_id IS NOT NULL AND status NOT IN ('UNPAID', 'CANCELLED', 'REFUNDED')")->fetchColumn();
    
    $items = "FROM order_item oi
              INNER JOIN orders o ON oi.order_id = o.order_id
              INNER JOIN products p ON oi.product_id = p.product_id
              LEFT JOIN category c ON p.category_id = c.category_id
              WHERE o.created_at >= :from_date AND o.status <> 'UNPAID' AND oi.status NOT IN ('CANCELLED', 'REFUNDED')";
    
    $stmt = $db->prepare("SELECT c.category_name as name, SUM(oi.quantity * oi.price) as revenue $items
                          GROUP BY c.category_id, c.category_name ORDER BY revenue DESC");
    $stmt->execute(['from_date' => $from->format('Y-m-d')]);
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $stmt = $db->prepare("SELECT p.product_id as id, p.product_name as name, SUM(oi.quantity) as sold,
                                 SUM(oi.quantity * oi.price) as revenue, p.stock_quantity as stock $items
                          GROUP BY p.product_id, p.product_name, p.stock_quantity ORDER BY revenue DESC LIMIT 10");
    $stmt->execute(['from_date' => $from->format('Y-m-d')]);
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    Response::success([
        'days' => $days,
        'revenue' => ['value' => round($current['revenue'], 2), 'growth' => $growth($current['revenue'], $previous['revenue'])],
        'orders' => ['value' => (int)$current['orders'], 'growth' => $growth($current['orders'], $previous['orders'])],
        'averageOrder' => ['value' => $average($current), 'growth' => $growth($average($current), $average($previous))],
        'newCustomers' => ['value' => $new, 'growth' => $growth($new, $newBefore)],
        'returningCustomers' => $returning,
        'averageCustomerSpend' => round((float)$lifetime, 2),
        'series' => $series,
        'categories' => array_map(function ($row) {
            return ['name' => $row['name'] ?? 'No category', 'revenue' => (float)$row['revenue']];
        }, $categories),
        'products' => array_map(function ($row) {
            return ['id' => (int)$row['id'], 'name' => $row['name'], 'sold' => (int)$row['sold'],
                    'revenue' => (float)$row['revenue'], 'stock' => (int)$row['stock']];
        }, $products)
    ], 'Analytics retrieved successfully');
    
} catch (Exception $e) {
    error_log("Analytics error: " . $e->getMessage());
    Response::serverError('Failed to retrieve analytics');
}
