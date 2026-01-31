<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: text/plain');

try {
    $db = Database::getInstance()->getConnection();
    
    echo "=== FIXING WISHLIST TABLE ===\n\n";
    
    // Drop existing table if it exists
    echo "1. Dropping existing wishlist table (if exists)...\n";
    $db->exec("DROP TABLE IF EXISTS wishlist");
    echo "   ✓ Done\n\n";
    
    // Create wishlist table with proper structure
    echo "2. Creating wishlist table...\n";
    $sql = "
    CREATE TABLE wishlist (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        UNIQUE KEY unique_wishlist (user_id, product_id),
        INDEX idx_user_id (user_id),
        INDEX idx_product_id (product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ";
    
    $db->exec($sql);
    echo "   ✓ Wishlist table created successfully!\n\n";
    
    // Verify the table structure
    echo "3. Verifying table structure...\n";
    $stmt = $db->query("DESCRIBE wishlist");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($columns as $col) {
        echo "   - {$col['Field']}: {$col['Type']}\n";
    }
    
    echo "\n✓ WISHLIST TABLE IS NOW READY!\n";
    echo "\nThe wishlist table has been created with:\n";
    echo "- Connection to users table (1 user can have many wishlist items)\n";
    echo "- Connection to products table (1 product can be in many wishlists)\n";
    echo "- Unique constraint (user can't add same product twice)\n";
    echo "- Automatic cleanup when user or product is deleted\n";
    
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    exit(1);
}
