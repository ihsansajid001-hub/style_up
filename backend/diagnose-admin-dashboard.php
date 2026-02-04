<?php
/**
 * Diagnose Admin Dashboard Issues
 * This script helps identify why the dashboard isn't showing real data
 */

header('Content-Type: text/html; charset=utf-8');

echo "<h1>Admin Dashboard Diagnostic Tool</h1>";
echo "<hr>";

// Test 1: Check if files exist
echo "<h2>Test 1: File Structure</h2>";
$files = [
    'config/database.php',
    'config/cors.php',
    'includes/Auth.class.php',
    'includes/Response.class.php',
    'api/admin/dashboard-stats.php'
];

foreach ($files as $file) {
    $exists = file_exists($file);
    $status = $exists ? '✓' : '✗';
    $color = $exists ? 'green' : 'red';
    echo "<p style='color: $color;'>$status $file</p>";
}

// Test 2: Database Connection
echo "<h2>Test 2: Database Connection</h2>";
try {
    require_once 'config/database.php';
    $db = Database::getInstance()->getConnection();
    echo "<p style='color: green;'>✓ Database connection successful</p>";
    
    // Test 3: Check data exists
    echo "<h2>Test 3: Database Data</h2>";
    
    $stmt = $db->query("SELECT COUNT(*) as total FROM users WHERE role = 'customer'");
    $customerCount = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Customers in database: <strong>$customerCount</strong></p>";
    
    $stmt = $db->query("SELECT COUNT(*) as total FROM users WHERE role = 'supplier'");
    $supplierCount = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Suppliers in database: <strong>$supplierCount</strong></p>";
    
    $stmt = $db->query("SELECT COUNT(*) as total FROM products WHERE approval_status = 'approved'");
    $productCount = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Approved products in database: <strong>$productCount</strong></p>";
    
    $stmt = $db->query("SELECT COUNT(*) as total FROM orders");
    $orderCount = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    echo "<p>Orders in database: <strong>$orderCount</strong></p>";
    
    // Test 4: Check recent customers
    echo "<h2>Test 4: Recent Customers</h2>";
    $stmt = $db->query("SELECT user_id, name, email, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC LIMIT 5");
    $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($customers) > 0) {
        echo "<table border='1' cellpadding='10' style='border-collapse: collapse; width: 100%;'>";
        echo "<tr><th>ID</th><th>Name</th><th>Email</th><th>Created At</th></tr>";
        foreach ($customers as $customer) {
            echo "<tr>";
            echo "<td>{$customer['user_id']}</td>";
            echo "<td>{$customer['name']}</td>";
            echo "<td>{$customer['email']}</td>";
            echo "<td>{$customer['created_at']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "<p style='color: orange;'>⚠ No customers found in database</p>";
    }
    
    // Test 5: Test API endpoint directly
    echo "<h2>Test 5: API Endpoint Test</h2>";
    echo "<p>Testing: <code>/api/admin/dashboard-stats.php</code></p>";
    
    // Check if admin exists
    $stmt = $db->query("SELECT user_id, name, email FROM users WHERE role = 'admin' LIMIT 1");
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($admin) {
        echo "<p style='color: green;'>✓ Admin account found: {$admin['name']} ({$admin['email']})</p>";
        echo "<p><strong>Note:</strong> To test the API, you need to:</p>";
        echo "<ol>";
        echo "<li>Log in to the admin dashboard</li>";
        echo "<li>Open browser console (F12)</li>";
        echo "<li>Check for any errors when loading the dashboard</li>";
        echo "<li>Look for the API request to <code>dashboard-stats.php</code></li>";
        echo "</ol>";
    } else {
        echo "<p style='color: red;'>✗ No admin account found</p>";
        echo "<p>Create an admin account first!</p>";
    }
    
    // Test 6: CORS Configuration
    echo "<h2>Test 6: CORS Configuration</h2>";
    if (file_exists('config/cors.php')) {
        echo "<p style='color: green;'>✓ CORS configuration file exists</p>";
        $corsContent = file_get_contents('config/cors.php');
        if (strpos($corsContent, 'Access-Control-Allow-Origin') !== false) {
            echo "<p style='color: green;'>✓ CORS headers are configured</p>";
        } else {
            echo "<p style='color: orange;'>⚠ CORS headers might not be properly configured</p>";
        }
    } else {
        echo "<p style='color: red;'>✗ CORS configuration file not found</p>";
    }
    
    // Test 7: Frontend Configuration
    echo "<h2>Test 7: Frontend Configuration Check</h2>";
    echo "<p>Expected API URL: <code>http://localhost/styleup-api/api</code></p>";
    echo "<p>Check your frontend <code>.env</code> file:</p>";
    echo "<pre>VITE_API_URL=http://localhost/styleup-api/api</pre>";
    
    // Summary
    echo "<hr>";
    echo "<h2 style='color: green;'>✓ Diagnostic Complete</h2>";
    echo "<h3>Summary:</h3>";
    echo "<ul>";
    echo "<li>Customers: $customerCount</li>";
    echo "<li>Suppliers: $supplierCount</li>";
    echo "<li>Products: $productCount</li>";
    echo "<li>Orders: $orderCount</li>";
    echo "</ul>";
    
    if ($customerCount > 0 && $supplierCount > 0) {
        echo "<p style='color: green; font-weight: bold;'>✓ Database has data! The issue is likely in the frontend connection.</p>";
        echo "<h3>Next Steps:</h3>";
        echo "<ol>";
        echo "<li>Make sure your frontend dev server is running (<code>npm run dev</code>)</li>";
        echo "<li>Check the browser console for errors (F12)</li>";
        echo "<li>Verify the API URL in <code>frontend/.env</code></li>";
        echo "<li>Make sure you're logged in as admin</li>";
        echo "<li>Click the 'Refresh Data' button on the dashboard</li>";
        echo "</ol>";
    } else {
        echo "<p style='color: orange; font-weight: bold;'>⚠ Database is empty! Add some data first.</p>";
        echo "<h3>To add test data:</h3>";
        echo "<ol>";
        echo "<li>Register some customers on the website</li>";
        echo "<li>Create supplier accounts</li>";
        echo "<li>Add products</li>";
        echo "</ol>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>✗ Database connection failed</p>";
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
        border-bottom: 2px solid #ddd;
        padding-bottom: 10px;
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
    code {
        background: #f0f0f0;
        padding: 2px 6px;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
    }
    pre {
        background: #f0f0f0;
        padding: 10px;
        border-radius: 5px;
        overflow-x: auto;
    }
    ol, ul {
        line-height: 1.8;
    }
</style>
