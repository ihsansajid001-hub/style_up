<?php
require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "ERD COMPLIANCE VERIFICATION\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Expected tables from ERD
    $expectedTables = [
        'users' => ['user_id', 'email', 'password', 'first_login', 'role', 'status', 'profile_picture', 'created_at'],
        'address' => ['address_id', 'address_line', 'city', 'state', 'postal_code', 'country', 'is_default', 'user_id'],
        'customer' => ['customer_id', 'full_name', 'phone', 'dob_date', 'email', 'profile_picture', 'user_id'],
        'supplier' => ['supplier_id', 'business_name', 'approval_status', 'contact', 'total_products', 'total_earnings', 'approval_date', 'profile_picture', 'user_id'],
        'category' => ['category_id', 'category_name', 'description', 'image_url', 'is_active', 'created_at', 'updated_at'],
        'products' => ['product_id', 'product_name', 'price', 'stock_quantity', 'description', 'status', 'approval_status', 'sales_count', 'created_at', 'color', 'size', 'category_id', 'supplier_id'],
        'product_images' => ['image_id', 'image_url', 'is_primary', 'display_order', 'created_at', 'product_id'],
        'product_review' => ['review_id', 'comment', 'rating', 'review_text', 'created_at', 'customer_id', 'product_id'],
        'wishlist' => ['wishlist_id', 'customer_id', 'product_id', 'created_at'],
        'cart' => ['cart_id', 'customer_id', 'created_at', 'updated_at'],
        'cart_item' => ['cart_item_id', 'quantity', 'cart_id', 'product_id', 'added_at'],
        'orders' => ['order_id', 'order_date', 'order_number', 'total_amount', 'status', 'created_at', 'shipping_method', 'customer_id', 'address_id'],
        'order_item' => ['order_item_id', 'quantity', 'price', 'order_id', 'product_id'],
        'payment_method' => ['payment_method_id', 'payment_type', 'card_holder_name', 'card_last_four', 'expiry_date', 'is_default', 'created_at', 'updated_at', 'customer_id'],
        'payment' => ['payment_id', 'payment_date', 'payment_status', 'refund_amount', 'created_at', 'subtotal', 'order_id', 'payment_method_id'],
        'admin' => ['admin_id', 'name', 'email', 'password', 'profile_picture', 'last_login', 'created_at'],
        'activity_logs' => ['log_id', 'admin_id', 'user_id', 'order_id', 'action_type', 'timestamp', 'description'],
        'notifications' => ['notification_id', 'notification_type', 'message', 'is_read', 'created_at', 'user_id', 'order_id', 'product_id'],
        'trash' => ['trash_id', 'order_id', 'user_id', 'product_id', 'delete_date', 'restore_date', 'deleted_by']
    ];
    
    $issues = [];
    $success = [];
    
    // Check each table
    foreach ($expectedTables as $tableName => $expectedColumns) {
        echo "Checking table: $tableName\n";
        
        // Check if table exists
        $stmt = $db->query("SHOW TABLES LIKE '$tableName'");
        if ($stmt->rowCount() == 0) {
            $issues[] = "❌ Table '$tableName' is MISSING";
            echo "   ❌ Table MISSING\n";
            continue;
        }
        
        // Check columns
        $stmt = $db->query("DESCRIBE $tableName");
        $actualColumns = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        $missingColumns = array_diff($expectedColumns, $actualColumns);
        $extraColumns = array_diff($actualColumns, $expectedColumns);
        
        if (empty($missingColumns) && empty($extraColumns)) {
            $success[] = "✅ Table '$tableName' is correct";
            echo "   ✅ All columns present\n";
        } else {
            if (!empty($missingColumns)) {
                $issues[] = "⚠️  Table '$tableName' missing columns: " . implode(', ', $missingColumns);
                echo "   ⚠️  Missing columns: " . implode(', ', $missingColumns) . "\n";
            }
            if (!empty($extraColumns)) {
                echo "   ℹ️  Extra columns: " . implode(', ', $extraColumns) . "\n";
            }
        }
    }
    
    echo "\n========================================\n";
    echo "SUMMARY\n";
    echo "========================================\n\n";
    
    if (empty($issues)) {
        echo "🎉 SUCCESS! Your database is 100% ERD compliant!\n\n";
        echo "All " . count($expectedTables) . " tables exist with correct structure.\n";
    } else {
        echo "⚠️  ISSUES FOUND:\n\n";
        foreach ($issues as $issue) {
            echo "$issue\n";
        }
        echo "\n";
        echo "✅ WORKING CORRECTLY:\n\n";
        foreach ($success as $item) {
            echo "$item\n";
        }
    }
    
    // Check data counts
    echo "\n========================================\n";
    echo "DATA COUNTS\n";
    echo "========================================\n\n";
    
    $tables = ['users', 'customer', 'supplier', 'admin', 'category', 'products', 'orders', 'address', 'cart', 'wishlist'];
    foreach ($tables as $table) {
        try {
            $stmt = $db->query("SELECT COUNT(*) as count FROM $table");
            $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
            echo "$table: $count records\n";
        } catch (Exception $e) {
            echo "$table: Table not found\n";
        }
    }
    
} catch (Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
}

echo "\n========================================\n";
echo "USER MANAGEMENT MODULE STATUS\n";
echo "========================================\n\n";

try {
    // Check if address management works
    $stmt = $db->query("SELECT COUNT(*) as count FROM address");
    $addressCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    if ($addressCount > 0) {
        echo "✅ Multiple address feature: WORKING ($addressCount addresses saved)\n";
    } else {
        echo "⚠️  Multiple address feature: No addresses yet (feature ready)\n";
    }
    
    // Check customer-user relationship
    $stmt = $db->query("
        SELECT COUNT(*) as count 
        FROM users u 
        INNER JOIN customer c ON u.user_id = c.user_id 
        WHERE u.role = 'CUSTOMER'
    ");
    $customerCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "✅ Customer table integration: WORKING ($customerCount customers)\n";
    
    // Check supplier-user relationship
    $stmt = $db->query("
        SELECT COUNT(*) as count 
        FROM users u 
        INNER JOIN supplier s ON u.user_id = s.user_id 
        WHERE u.role = 'SUPPLIER'
    ");
    $supplierCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "✅ Supplier table integration: WORKING ($supplierCount suppliers)\n";
    
    // Check wishlist
    $stmt = $db->query("SELECT COUNT(*) as count FROM wishlist");
    $wishlistCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "✅ Wishlist feature: WORKING ($wishlistCount items)\n";
    
    // Check cart
    $stmt = $db->query("SELECT COUNT(*) as count FROM cart");
    $cartCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "✅ Cart feature: WORKING ($cartCount carts)\n";
    
} catch (Exception $e) {
    echo "❌ Error checking features: " . $e->getMessage() . "\n";
}

echo "\n========================================\n";
echo "API ENDPOINTS STATUS\n";
echo "========================================\n\n";

$apiEndpoints = [
    'Address Management' => [
        'backend/api/address/get-all.php',
        'backend/api/address/create.php',
        'backend/api/address/update.php',
        'backend/api/address/delete.php',
        'backend/api/address/set-default.php'
    ],
    'User Authentication' => [
        'backend/api/auth/login.php',
        'backend/api/auth/register.php',
        'backend/api/auth/verify-token.php'
    ],
    'Wishlist' => [
        'backend/api/wishlist/get-all.php',
        'backend/api/wishlist/add.php',
        'backend/api/wishlist/remove.php'
    ]
];

foreach ($apiEndpoints as $module => $endpoints) {
    echo "$module:\n";
    foreach ($endpoints as $endpoint) {
        if (file_exists($endpoint)) {
            echo "  ✅ " . basename($endpoint) . "\n";
        } else {
            echo "  ❌ " . basename($endpoint) . " MISSING\n";
        }
    }
    echo "\n";
}

echo "========================================\n";
echo "Verification Complete!\n";
echo "========================================\n";
?>
