<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once __DIR__ . '/config/database.php';

echo "<h2>Fix Registration Tables</h2>";

try {
    $db = Database::getInstance()->getConnection();
    echo "<p>✅ Database connected</p>";
    
    // Create activity_logs table if not exists
    echo "<h3>Creating activity_logs table...</h3>";
    $sql = "CREATE TABLE IF NOT EXISTS activity_logs (
        log_id INT AUTO_INCREMENT PRIMARY KEY,
        admin_id INT NULL,
        user_id INT NULL,
        action_type VARCHAR(100) NOT NULL,
        description TEXT,
        order_id INT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (admin_id) REFERENCES admin(admin_id) ON DELETE SET NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE SET NULL,
        INDEX idx_admin (admin_id),
        INDEX idx_user (user_id),
        INDEX idx_timestamp (timestamp)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $db->exec($sql);
    echo "<p>✅ activity_logs table created/verified</p>";
    
    // Create notifications table if not exists
    echo "<h3>Creating notifications table...</h3>";
    $sql = "CREATE TABLE IF NOT EXISTS notifications (
        notification_id INT AUTO_INCREMENT PRIMARY KEY,
        notification_type VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        is_read TINYINT(1) DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_is_read (is_read),
        INDEX idx_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $db->exec($sql);
    echo "<p>✅ notifications table created/verified</p>";
    
    // Verify cart table exists
    echo "<h3>Verifying cart table...</h3>";
    $sql = "CREATE TABLE IF NOT EXISTS cart (
        cart_id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
        UNIQUE KEY unique_customer_cart (customer_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $db->exec($sql);
    echo "<p>✅ cart table created/verified</p>";
    
    // Test registration now
    echo "<h3>Testing Registration...</h3>";
    require_once __DIR__ . '/includes/Auth.class.php';
    
    $testData = [
        'email' => 'testuser' . time() . '@example.com',
        'password' => 'password123',
        'first_name' => 'Test',
        'last_name' => 'User'
    ];
    
    $auth = new Auth();
    $result = $auth->register($testData);
    
    if ($result['success']) {
        echo "<p style='color: green; font-weight: bold;'>✅ Registration test SUCCESSFUL!</p>";
        echo "<p>User ID: " . $result['user_id'] . "</p>";
        echo "<p>Email: " . $testData['email'] . "</p>";
    } else {
        echo "<p style='color: red; font-weight: bold;'>❌ Registration test FAILED</p>";
        echo "<p>Error: " . $result['message'] . "</p>";
    }
    
    echo "<hr>";
    echo "<h3>✅ All tables fixed! Registration should work now.</h3>";
    echo "<p><a href='test-registration-debug.php'>Run Full Debug Test</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
    echo "<pre>" . $e->getTraceAsString() . "</pre>";
}
?>
