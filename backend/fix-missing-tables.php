<?php
/**
 * Fix Missing Tables and Columns
 */

try {
    $dsn = "mysql:host=localhost;dbname=style_up_db;charset=utf8mb4";
    $pdo = new PDO($dsn, 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "Fixing missing tables and columns...\n\n";
    
    // Fix 1: Create order_items table if missing
    $pdo->exec("CREATE TABLE IF NOT EXISTS order_items (
        order_item_id INT PRIMARY KEY AUTO_INCREMENT,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(product_id)
    )");
    echo "✅ order_items table created/verified\n";
    
    // Fix 2: Create cart_items table if missing
    $pdo->exec("CREATE TABLE IF NOT EXISTS cart_items (
        cart_item_id INT PRIMARY KEY AUTO_INCREMENT,
        cart_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cart_id) REFERENCES cart(cart_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(product_id)
    )");
    echo "✅ cart_items table created/verified\n";
    
    // Fix 3: Add user_id to payment_method if missing
    $stmt = $pdo->query("SHOW COLUMNS FROM payment_method LIKE 'user_id'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE payment_method ADD COLUMN user_id INT NOT NULL AFTER payment_method_id");
        $pdo->exec("ALTER TABLE payment_method ADD FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE");
        echo "✅ user_id column added to payment_method\n";
    } else {
        echo "✅ user_id already exists in payment_method\n";
    }
    
    // Fix 4: Add notification_type to notifications if missing
    $stmt = $pdo->query("SHOW COLUMNS FROM notifications LIKE 'notification_type'");
    if ($stmt->rowCount() == 0) {
        $pdo->exec("ALTER TABLE notifications ADD COLUMN notification_type VARCHAR(50) NOT NULL AFTER user_id");
        echo "✅ notification_type column added to notifications\n";
    } else {
        echo "✅ notification_type already exists in notifications\n";
    }
    
    echo "\n✅ ALL FIXES APPLIED!\n";
    echo "\nRefresh the comprehensive check to verify.\n";
    
} catch (PDOException $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>
