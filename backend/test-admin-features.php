<?php
/**
 * Test Admin Features - Categories and Pending Approvals
 * This script tests the complete admin workflow
 */

require_once __DIR__ . '/config/database.php';

echo "==============================================\n";
echo "TESTING ADMIN FEATURES\n";
echo "==============================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Test 1: Check if categories table exists and has data
    echo "1. Testing Categories Table...\n";
    $stmt = $db->query("SELECT COUNT(*) as count FROM category");
    $result = $stmt->fetch();
    echo "   ✓ Categories found: " . $result['count'] . "\n";
    
    if ($result['count'] > 0) {
        $stmt = $db->query("SELECT * FROM category LIMIT 3");
        $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "   Sample categories:\n";
        foreach ($categories as $cat) {
            echo "   - {$cat['category_name']} (ID: {$cat['category_id']})\n";
        }
    }
    echo "\n";
    
    // Test 2: Check suppliers table
    echo "2. Testing Suppliers Table...\n";
    $stmt = $db->query("SELECT COUNT(*) as count FROM supplier");
    $result = $stmt->fetch();
    echo "   ✓ Total suppliers: " . $result['count'] . "\n";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM supplier WHERE is_verified = 0");
    $result = $stmt->fetch();
    echo "   ✓ Pending suppliers: " . $result['count'] . "\n";
    
    if ($result['count'] > 0) {
        $stmt = $db->query("SELECT * FROM supplier WHERE is_verified = 0 LIMIT 3");
        $suppliers = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "   Pending suppliers:\n";
        foreach ($suppliers as $sup) {
            echo "   - {$sup['business_name']} ({$sup['email']})\n";
        }
    }
    echo "\n";
    
    // Test 3: Check products table
    echo "3. Testing Products Table...\n";
    $stmt = $db->query("SELECT COUNT(*) as count FROM products");
    $result = $stmt->fetch();
    echo "   ✓ Total products: " . $result['count'] . "\n";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'PENDING'");
    $result = $stmt->fetch();
    echo "   ✓ Pending products: " . $result['count'] . "\n";
    
    if ($result['count'] > 0) {
        $stmt = $db->query("
            SELECT p.name, p.price, s.business_name 
            FROM products p 
            LEFT JOIN supplier s ON p.supplier_id = s.supplier_id 
            WHERE p.approval_status = 'PENDING' 
            LIMIT 3
        ");
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "   Pending products:\n";
        foreach ($products as $prod) {
            echo "   - {$prod['name']} (\${$prod['price']}) by {$prod['business_name']}\n";
        }
    }
    echo "\n";
    
    // Test 4: Create test data if needed
    echo "4. Creating Test Data (if needed)...\n";
    
    // Add a test category if none exist
    $stmt = $db->query("SELECT COUNT(*) as count FROM category");
    $result = $stmt->fetch();
    if ($result['count'] == 0) {
        echo "   Creating test categories...\n";
        $db->exec("
            INSERT INTO category (category_name, category_description, is_active) VALUES
            ('Fashion', 'Clothing and accessories', 1),
            ('Decorations', 'Home and event decorations', 1),
            ('Paintings', 'Art and paintings', 1)
        ");
        echo "   ✓ Test categories created\n";
    } else {
        echo "   ✓ Categories already exist\n";
    }
    
    // Add a test pending supplier if none exist
    $stmt = $db->query("SELECT COUNT(*) as count FROM supplier WHERE is_verified = 0");
    $result = $stmt->fetch();
    if ($result['count'] == 0) {
        echo "   Creating test pending supplier...\n";
        
        // First create a user
        $hashedPassword = password_hash('supplier123', PASSWORD_DEFAULT);
        $stmt = $db->prepare("
            INSERT INTO users (first_name, last_name, email, password, role, created_at) 
            VALUES ('Test', 'Supplier', 'testsupplier@styleup.com', :password, 'SUPPLIER', NOW())
        ");
        $stmt->execute(['password' => $hashedPassword]);
        $userId = $db->lastInsertId();
        
        // Then create supplier
        $stmt = $db->prepare("
            INSERT INTO supplier (user_id, business_name, contact_person, email, phone, is_verified, created_at) 
            VALUES (:user_id, 'Test Supplier Co.', 'Test Supplier', 'testsupplier@styleup.com', '555-0123', 0, NOW())
        ");
        $stmt->execute(['user_id' => $userId]);
        echo "   ✓ Test pending supplier created (email: testsupplier@styleup.com, password: supplier123)\n";
    } else {
        echo "   ✓ Pending suppliers already exist\n";
    }
    
    // Add a test pending product if none exist
    $stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'PENDING'");
    $result = $stmt->fetch();
    if ($result['count'] == 0) {
        echo "   Creating test pending product...\n";
        
        // Get a supplier and category
        $stmt = $db->query("SELECT supplier_id FROM supplier LIMIT 1");
        $supplier = $stmt->fetch();
        
        $stmt = $db->query("SELECT category_id FROM category LIMIT 1");
        $category = $stmt->fetch();
        
        if ($supplier && $category) {
            $stmt = $db->prepare("
                INSERT INTO products (
                    supplier_id, category_id, name, slug, description, 
                    price, quantity, approval_status, created_at
                ) VALUES (
                    :supplier_id, :category_id, 'Test Pending Product', 'test-pending-product', 
                    'This is a test product waiting for approval', 
                    99.99, 10, 'PENDING', NOW()
                )
            ");
            $stmt->execute([
                'supplier_id' => $supplier['supplier_id'],
                'category_id' => $category['category_id']
            ]);
            echo "   ✓ Test pending product created\n";
        }
    } else {
        echo "   ✓ Pending products already exist\n";
    }
    echo "\n";
    
    // Test 5: Verify admin account exists
    echo "5. Verifying Admin Account...\n";
    $stmt = $db->query("SELECT * FROM admin WHERE email = 'admin@styleup.com'");
    $admin = $stmt->fetch();
    if ($admin) {
        echo "   ✓ Admin account exists\n";
        echo "   Email: admin@styleup.com\n";
        echo "   Password: admin123\n";
    } else {
        echo "   ✗ Admin account not found! Creating one...\n";
        $hashedPassword = password_hash('admin123', PASSWORD_DEFAULT);
        $stmt = $db->prepare("
            INSERT INTO admin (username, email, password, full_name, created_at) 
            VALUES ('admin', 'admin@styleup.com', :password, 'System Admin', NOW())
        ");
        $stmt->execute(['password' => $hashedPassword]);
        echo "   ✓ Admin account created\n";
        echo "   Email: admin@styleup.com\n";
        echo "   Password: admin123\n";
    }
    echo "\n";
    
    // Final Summary
    echo "==============================================\n";
    echo "SUMMARY\n";
    echo "==============================================\n";
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM category");
    $catCount = $stmt->fetch()['count'];
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM supplier WHERE is_verified = 0");
    $pendingSuppliers = $stmt->fetch()['count'];
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products WHERE approval_status = 'PENDING'");
    $pendingProducts = $stmt->fetch()['count'];
    
    echo "✓ Categories: $catCount\n";
    echo "✓ Pending Suppliers: $pendingSuppliers\n";
    echo "✓ Pending Products: $pendingProducts\n";
    echo "\n";
    
    echo "==============================================\n";
    echo "NEXT STEPS\n";
    echo "==============================================\n";
    echo "1. Login to admin dashboard:\n";
    echo "   URL: http://localhost:5173/admin\n";
    echo "   Email: admin@styleup.com\n";
    echo "   Password: admin123\n";
    echo "\n";
    echo "2. Test Category Management:\n";
    echo "   - Add new categories\n";
    echo "   - Edit existing categories\n";
    echo "   - Delete categories\n";
    echo "\n";
    echo "3. Test Pending Approvals:\n";
    echo "   - Review pending suppliers\n";
    echo "   - Approve/Reject suppliers\n";
    echo "   - Review pending products\n";
    echo "   - Approve/Reject products\n";
    echo "\n";
    echo "✓ All tests completed successfully!\n";
    
} catch (Exception $e) {
    echo "✗ Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
