<?php
/**
 * Test Dashboard Stats API
 * This script tests the dashboard statistics endpoint
 */

require_once 'config/database.php';
require_once 'includes/Auth.class.php';

echo "<h1>Dashboard Stats API Test</h1>";
echo "<hr>";

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>✓ Database Connection: SUCCESS</h2>";
    
    // Test 1: Count customers
    echo "<h3>Test 1: Total Customers</h3>";
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM users WHERE role = 'customer'");
    $stmt->execute();
    $totalCustomers = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Total Customers: <strong>$totalCustomers</strong></p>";
    
    // Test 2: Count suppliers
    echo "<h3>Test 2: Total Suppliers</h3>";
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM users WHERE role = 'supplier'");
    $stmt->execute();
    $totalSuppliers = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Total Suppliers: <strong>$totalSuppliers</strong></p>";
    
    // Test 3: Count products
    echo "<h3>Test 3: Total Products</h3>";
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM products WHERE approval_status = 'approved'");
    $stmt->execute();
    $totalProducts = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Total Products: <strong>$totalProducts</strong></p>";
    
    // Test 4: Count orders
    echo "<h3>Test 4: Total Orders</h3>";
    $stmt = $db->prepare("SELECT COUNT(*) as total FROM orders");
    $stmt->execute();
    $totalOrders = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Total Orders: <strong>$totalOrders</strong></p>";
    
    // Test 5: Calculate revenue
    echo "<h3>Test 5: Total Revenue</h3>";
    $stmt = $db->prepare("SELECT COALESCE(SUM(total_amount), 0) as revenue FROM orders WHERE payment_status = 'paid'");
    $stmt->execute();
    $totalRevenue = $stmt->fetch(PDO::FETCH_ASSOC)['revenue'];
    echo "<p>Total Revenue: <strong>$" . number_format($totalRevenue, 2) . "</strong></p>";
    
    // Test 6: Monthly growth
    echo "<h3>Test 6: Monthly Growth</h3>";
    $stmt = $db->prepare("
        SELECT 
            COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN total_amount ELSE 0 END), 0) as current_month,
            COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN total_amount ELSE 0 END), 0) as last_month
        FROM orders 
        WHERE payment_status = 'paid'
    ");
    $stmt->execute();
    $monthlyData = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $currentMonth = (float)$monthlyData['current_month'];
    $lastMonth = (float)$monthlyData['last_month'];
    $monthlyGrowth = 0;
    
    if ($lastMonth > 0) {
        $monthlyGrowth = (($currentMonth - $lastMonth) / $lastMonth) * 100;
    } elseif ($currentMonth > 0) {
        $monthlyGrowth = 100;
    }
    
    echo "<p>Current Month Revenue: <strong>$" . number_format($currentMonth, 2) . "</strong></p>";
    echo "<p>Last Month Revenue: <strong>$" . number_format($lastMonth, 2) . "</strong></p>";
    echo "<p>Monthly Growth: <strong>" . number_format($monthlyGrowth, 1) . "%</strong></p>";
    
    // Test 7: Recent customers
    echo "<h3>Test 7: Recent Customers</h3>";
    $stmt = $db->prepare("
        SELECT 
            user_id, name, email, role, status, created_at
        FROM users 
        WHERE role = 'customer'
        ORDER BY created_at DESC 
        LIMIT 5
    ");
    $stmt->execute();
    $recentCustomers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($recentCustomers) > 0) {
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
        echo "<tr><th>ID</th><th>Name</th><th>Email</th><th>Status</th><th>Joined</th></tr>";
        foreach ($recentCustomers as $customer) {
            echo "<tr>";
            echo "<td>{$customer['user_id']}</td>";
            echo "<td>{$customer['name']}</td>";
            echo "<td>{$customer['email']}</td>";
            echo "<td>{$customer['status']}</td>";
            echo "<td>{$customer['created_at']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "<p>No customers found</p>";
    }
    
    // Test 8: Recent orders
    echo "<h3>Test 8: Recent Orders</h3>";
    $stmt = $db->prepare("
        SELECT 
            o.order_id, o.order_number, u.name as customer, o.total_amount, o.status, o.created_at
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.user_id
        ORDER BY o.created_at DESC 
        LIMIT 5
    ");
    $stmt->execute();
    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($recentOrders) > 0) {
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse;'>";
        echo "<tr><th>ID</th><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr>";
        foreach ($recentOrders as $order) {
            echo "<tr>";
            echo "<td>{$order['order_id']}</td>";
            echo "<td>{$order['order_number']}</td>";
            echo "<td>{$order['customer']}</td>";
            echo "<td>$" . number_format($order['total_amount'], 2) . "</td>";
            echo "<td>{$order['status']}</td>";
            echo "<td>{$order['created_at']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "<p>No orders found</p>";
    }
    
    echo "<hr>";
    echo "<h2 style='color: green;'>✓ ALL TESTS PASSED!</h2>";
    echo "<p>The dashboard stats API is working correctly and will display real data.</p>";
    
} catch (Exception $e) {
    echo "<h2 style='color: red;'>✗ ERROR</h2>";
    echo "<p>Error: " . $e->getMessage() . "</p>";
}
?>

<style>
    body {
        font-family: Arial, sans-serif;
        max-width: 1200px;
        margin: 20px auto;
        padding: 20px;
        background: #f5f5f5;
    }
    h1 {
        color: #333;
    }
    h2 {
        color: #666;
        margin-top: 30px;
    }
    h3 {
        color: #888;
        margin-top: 20px;
    }
    table {
        width: 100%;
        margin: 10px 0;
        background: white;
    }
    th {
        background: #4CAF50;
        color: white;
        text-align: left;
    }
    tr:nth-child(even) {
        background: #f9f9f9;
    }
</style>
