<?php
/**
 * Check Database Structure
 * Verify all critical table structures
 */

header('Content-Type: text/plain; charset=utf-8');

try {
    $dsn = "mysql:host=localhost;dbname=style_up_db;charset=utf8mb4";
    $pdo = new PDO($dsn, 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "=== DATABASE STRUCTURE CHECK ===\n\n";
    
    // Check 1: payment_method table
    echo "1. PAYMENT_METHOD TABLE\n";
    $stmt = $pdo->query("DESCRIBE payment_method");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columns as $col) {
        echo "   - {$col['Field']} ({$col['Type']}) " . ($col['Null'] == 'NO' ? 'NOT NULL' : 'NULL') . "\n";
    }
    echo "\n";
    
    // Check 2: activity_logs table
    echo "2. ACTIVITY_LOGS TABLE\n";
    $stmt = $pdo->query("DESCRIBE activity_logs");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columns as $col) {
        echo "   - {$col['Field']} ({$col['Type']}) " . ($col['Null'] == 'NO' ? 'NOT NULL' : 'NULL') . "\n";
    }
    echo "\n";
    
    // Check 3: trash table
    echo "3. TRASH TABLE\n";
    $stmt = $pdo->query("DESCRIBE trash");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $hasCategoryId = false;
    foreach ($columns as $col) {
        echo "   - {$col['Field']} ({$col['Type']}) " . ($col['Null'] == 'NO' ? 'NOT NULL' : 'NULL') . "\n";
        if ($col['Field'] == 'category_id') {
            $hasCategoryId = true;
        }
    }
    echo "\n";
    if ($hasCategoryId) {
        echo "   ✅ Category soft delete is SUPPORTED!\n";
    } else {
        echo "   ❌ Category soft delete is NOT SUPPORTED!\n";
    }
    echo "\n";
    
    // Check 4: notifications table
    echo "4. NOTIFICATIONS TABLE\n";
    $stmt = $pdo->query("DESCRIBE notifications");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columns as $col) {
        echo "   - {$col['Field']} ({$col['Type']}) " . ($col['Null'] == 'NO' ? 'NOT NULL' : 'NULL') . "\n";
    }
    echo "\n";
    
    // Check 5: Foreign Keys
    echo "5. FOREIGN KEY CONSTRAINTS\n";
    
    $fkQuery = "SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = 'style_up_db'
    AND REFERENCED_TABLE_NAME IS NOT NULL
    ORDER BY TABLE_NAME, COLUMN_NAME";
    
    $stmt = $pdo->query($fkQuery);
    $fks = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($fks as $fk) {
        echo "   - {$fk['TABLE_NAME']}.{$fk['COLUMN_NAME']} → {$fk['REFERENCED_TABLE_NAME']}.{$fk['REFERENCED_COLUMN_NAME']}\n";
    }
    echo "\n";
    
    // Check 6: Row Counts
    echo "6. TABLE ROW COUNTS\n";
    
    $tables = [
        'users', 'customer', 'supplier', 'admin',
        'products', 'category', 'orders', 'order_items',
        'cart', 'cart_items', 'payment', 'payment_method',
        'wishlist', 'notifications', 'activity_logs', 'trash'
    ];
    
    foreach ($tables as $table) {
        try {
            $stmt = $pdo->query("SELECT COUNT(*) FROM `$table`");
            $count = $stmt->fetchColumn();
            echo "   - $table: $count rows\n";
        } catch (Exception $e) {
            echo "   - $table: ERROR - " . $e->getMessage() . "\n";
        }
    }
    echo "\n";
    
    echo "=== CHECK COMPLETE ===\n";
    
} catch (PDOException $e) {
    echo "Database connection error: " . $e->getMessage() . "\n";
}
?>
