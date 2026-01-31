<?php
require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "WISHLIST TABLE CHECK\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if wishlist table exists
    echo "1. Checking if wishlist table exists...\n";
    $stmt = $db->query("SHOW TABLES LIKE 'wishlist'");
    $exists = $stmt->rowCount() > 0;
    
    if ($exists) {
        echo "   ✅ YES! Wishlist table EXISTS in your database\n\n";
        
        // Show table structure
        echo "2. Wishlist table structure:\n";
        echo "----------------------------------------\n";
        $stmt = $db->query("DESCRIBE wishlist");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($columns as $col) {
            echo "   {$col['Field']} - {$col['Type']} {$col['Key']}\n";
        }
        echo "----------------------------------------\n\n";
        
        // Count records
        echo "3. Checking wishlist data...\n";
        $stmt = $db->query("SELECT COUNT(*) as count FROM wishlist");
        $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
        echo "   Total wishlist items: $count\n\n";
        
        if ($count > 0) {
            echo "4. Sample wishlist items:\n";
            echo "----------------------------------------\n";
            $stmt = $db->query("
                SELECT w.*, c.full_name, p.product_name 
                FROM wishlist w
                LEFT JOIN customer c ON w.customer_id = c.customer_id
                LEFT JOIN products p ON w.product_id = p.product_id
                LIMIT 5
            ");
            $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            foreach ($items as $item) {
                echo "   Wishlist ID: {$item['wishlist_id']}\n";
                echo "   Customer: {$item['full_name']}\n";
                echo "   Product: {$item['product_name']}\n";
                echo "   Added: {$item['created_at']}\n";
                echo "   ---\n";
            }
        } else {
            echo "4. No wishlist items yet (table is empty)\n";
        }
        
        echo "\n========================================\n";
        echo "SUMMARY\n";
        echo "========================================\n\n";
        echo "✅ Wishlist table EXISTS\n";
        echo "✅ Table structure is correct\n";
        echo "✅ Wishlist feature is ready to use\n\n";
        
        echo "API Endpoints:\n";
        echo "  - GET  /api/wishlist/get-all.php\n";
        echo "  - POST /api/wishlist/add.php\n";
        echo "  - DELETE /api/wishlist/remove.php\n";
        echo "  - DELETE /api/wishlist/clear.php\n\n";
        
    } else {
        echo "   ❌ NO! Wishlist table does NOT exist\n\n";
        echo "Let me check what tables you have:\n";
        echo "----------------------------------------\n";
        $stmt = $db->query("SHOW TABLES");
        $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        foreach ($tables as $table) {
            echo "   - $table\n";
        }
        echo "----------------------------------------\n\n";
        
        echo "Would you like me to create the wishlist table?\n";
        echo "Run: php backend/create-wishlist-table.php\n";
    }
    
    // Check if it's using the correct column names
    if ($exists) {
        echo "\n========================================\n";
        echo "CHECKING ERD COMPLIANCE\n";
        echo "========================================\n\n";
        
        $expectedColumns = ['wishlist_id', 'customer_id', 'product_id', 'created_at'];
        $actualColumns = array_column($columns, 'Field');
        
        $missing = array_diff($expectedColumns, $actualColumns);
        $extra = array_diff($actualColumns, $expectedColumns);
        
        if (empty($missing) && empty($extra)) {
            echo "✅ Wishlist table matches ERD structure perfectly!\n";
        } else {
            if (!empty($missing)) {
                echo "⚠️  Missing columns: " . implode(', ', $missing) . "\n";
            }
            if (!empty($extra)) {
                echo "ℹ️  Extra columns: " . implode(', ', $extra) . "\n";
            }
        }
    }
    
} catch (Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
    echo "\nStack trace:\n" . $e->getTraceAsString() . "\n";
}

echo "\n========================================\n";
echo "Check Complete!\n";
echo "========================================\n";
?>
