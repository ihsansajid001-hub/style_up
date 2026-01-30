<?php
/**
 * Test Admin Login
 * Run this file to verify admin account exists and password works
 * URL: http://localhost/styleup/backend/test-admin-login.php
 */

require_once __DIR__ . '/config/database.php';

header('Content-Type: text/html; charset=utf-8');

echo "<h1>Admin Login Test</h1>";
echo "<hr>";

try {
    $db = Database::getInstance()->getConnection();
    
    // Test 1: Check if admin table exists
    echo "<h2>Test 1: Check Admin Table</h2>";
    try {
        $stmt = $db->query("SELECT COUNT(*) as count FROM admin");
        $result = $stmt->fetch();
        echo "✅ Admin table exists<br>";
        echo "📊 Total admins: " . $result['count'] . "<br>";
    } catch (Exception $e) {
        echo "❌ Admin table doesn't exist<br>";
        echo "Error: " . $e->getMessage() . "<br>";
    }
    
    echo "<hr>";
    
    // Test 2: Check specific admin account
    echo "<h2>Test 2: Check Admin Account</h2>";
    $stmt = $db->prepare("SELECT * FROM admin WHERE email = :email");
    $stmt->execute(['email' => 'admin1@styleup.com']);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($admin) {
        echo "✅ Admin account found<br>";
        echo "📧 Email: " . $admin['email'] . "<br>";
        echo "👤 Name: " . $admin['name'] . "<br>";
        echo "🔑 Password Hash: " . substr($admin['password'], 0, 20) . "...<br>";
    } else {
        echo "❌ Admin account NOT found<br>";
        echo "Run FIX_DATABASE_NOW.bat to create it<br>";
    }
    
    echo "<hr>";
    
    // Test 3: Verify password
    echo "<h2>Test 3: Verify Password</h2>";
    if ($admin) {
        $testPassword = 'admin123';
        if (password_verify($testPassword, $admin['password'])) {
            echo "✅ Password 'admin123' is CORRECT<br>";
        } else {
            echo "❌ Password 'admin123' is INCORRECT<br>";
        }
    }
    
    echo "<hr>";
    
    // Test 4: Check categories
    echo "<h2>Test 4: Check Sample Data</h2>";
    $stmt = $db->query("SELECT COUNT(*) as count FROM categories");
    $result = $stmt->fetch();
    echo "📁 Categories: " . $result['count'] . "<br>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products");
    $result = $stmt->fetch();
    echo "📦 Products: " . $result['count'] . "<br>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM suppliers");
    $result = $stmt->fetch();
    echo "🏪 Suppliers: " . $result['count'] . "<br>";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM orders");
    $result = $stmt->fetch();
    echo "🛒 Orders: " . $result['count'] . "<br>";
    
    echo "<hr>";
    
    // Test 5: Show all admins
    echo "<h2>Test 5: All Admin Accounts</h2>";
    $stmt = $db->query("SELECT admin_id, name, email, created_at FROM admin");
    $admins = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($admins) > 0) {
        echo "<table border='1' cellpadding='10'>";
        echo "<tr><th>ID</th><th>Name</th><th>Email</th><th>Created</th></tr>";
        foreach ($admins as $a) {
            echo "<tr>";
            echo "<td>" . $a['admin_id'] . "</td>";
            echo "<td>" . $a['name'] . "</td>";
            echo "<td>" . $a['email'] . "</td>";
            echo "<td>" . $a['created_at'] . "</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "No admin accounts found<br>";
    }
    
    echo "<hr>";
    echo "<h2>✅ All Tests Complete</h2>";
    echo "<p><strong>Admin Login Credentials:</strong></p>";
    echo "<ul>";
    echo "<li>Email: admin1@styleup.com</li>";
    echo "<li>Password: admin123</li>";
    echo "<li>URL: <a href='http://localhost:5173/admin'>http://localhost:5173/admin</a></li>";
    echo "</ul>";
    
} catch (Exception $e) {
    echo "<h2>❌ Error</h2>";
    echo "<p>" . $e->getMessage() . "</p>";
}
?>
