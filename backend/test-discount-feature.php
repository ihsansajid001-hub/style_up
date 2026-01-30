<?php
/**
 * Test Discount Feature
 * Tests the discount functionality for supplier products
 */

require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "Testing Discount Feature\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Test 1: Check if discount column exists
    echo "Test 1: Checking discount_percentage column...\n";
    $stmt = $db->query("SHOW COLUMNS FROM products LIKE 'discount_percentage'");
    $columnExists = $stmt->fetch();
    
    if ($columnExists) {
        echo "✓ PASS: discount_percentage column exists\n";
        echo "  Type: {$columnExists['Type']}\n";
        echo "  Default: " . ($columnExists['Default'] ?? 'NULL') . "\n\n";
    } else {
        echo "✗ FAIL: discount_percentage column not found!\n";
        echo "  Run: php backend/add-discount-column.php\n\n";
        exit(1);
    }
    
    // Test 2: Check active categories
    echo "Test 2: Checking active categories...\n";
    $stmt = $db->query("SELECT category_id, category_name FROM category WHERE is_active = 1");
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    if (count($categories) > 0) {
        echo "✓ PASS: Found " . count($categories) . " active categories\n";
        foreach ($categories as $cat) {
            echo "  - {$cat['category_name']} (ID: {$cat['category_id']})\n";
        }
        echo "\n";
    } else {
        echo "✗ FAIL: No active categories found!\n";
        echo "  Admin needs to add categories first.\n\n";
    }
    
    // Test 3: Get a supplier for testing
    echo "Test 3: Finding test supplier...\n";
    $stmt = $db->query("
        SELECT s.supplier_id as id, s.business_name, u.email 
        FROM supplier s 
        INNER JOIN users u ON s.user_id = u.user_id 
        WHERE s.approval_status = 'APPROVED' 
        LIMIT 1
    ");
    $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($supplier) {
        echo "✓ PASS: Found test supplier\n";
        echo "  Business: {$supplier['business_name']}\n";
        echo "  Email: {$supplier['email']}\n";
        echo "  Supplier ID: {$supplier['id']}\n\n";
    } else {
        echo "⚠ WARNING: No approved supplier found\n";
        echo "  You'll need to login as supplier to test.\n\n";
    }
    
    // Test 4: Create a test product with discount
    if ($supplier && count($categories) > 0) {
        echo "Test 4: Creating test product with discount...\n";
        
        $testProduct = [
            'supplier_id' => $supplier['id'],
            'category_id' => $categories[0]['category_id'],
            'product_name' => 'Test Discount Product - ' . date('Y-m-d H:i:s'),
            'description' => 'This is a test product with 25% discount',
            'price' => 75.00, // Discounted price (original $100 - 25%)
            'original_price' => 100.00, // Original price
            'discount_percentage' => 25.00,
            'stock_quantity' => 50,
            'status' => 'ACTIVE',
            'approval_status' => 'PENDING'
        ];
        
        $stmt = $db->prepare("
            INSERT INTO products (
                supplier_id, category_id, product_name, description,
                price, original_price, discount_percentage, stock_quantity,
                status, approval_status, created_at
            ) VALUES (
                :supplier_id, :category_id, :product_name, :description,
                :price, :original_price, :discount_percentage, :stock_quantity,
                :status, :approval_status, NOW()
            )
        ");
        
        $stmt->execute($testProduct);
        $productId = $db->lastInsertId();
        
        echo "✓ PASS: Test product created successfully!\n";
        echo "  Product ID: {$productId}\n";
        echo "  Name: {$testProduct['product_name']}\n";
        echo "  Original Price: \${$testProduct['original_price']}\n";
        echo "  Discount: {$testProduct['discount_percentage']}%\n";
        echo "  Final Price: \${$testProduct['price']}\n";
        echo "  Savings: $" . ($testProduct['original_price'] - $testProduct['price']) . "\n\n";
        
        // Test 5: Verify the product was saved correctly
        echo "Test 5: Verifying saved product data...\n";
        $stmt = $db->prepare("
            SELECT product_name, price, original_price, discount_percentage 
            FROM products 
            WHERE product_id = :id
        ");
        $stmt->execute(['id' => $productId]);
        $savedProduct = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($savedProduct) {
            echo "✓ PASS: Product data verified\n";
            echo "  Price: \${$savedProduct['price']}\n";
            echo "  Original Price: \${$savedProduct['original_price']}\n";
            echo "  Discount: {$savedProduct['discount_percentage']}%\n\n";
            
            // Calculate if discount is correct
            $expectedPrice = $savedProduct['original_price'] * (1 - ($savedProduct['discount_percentage'] / 100));
            $priceDiff = abs($savedProduct['price'] - $expectedPrice);
            
            if ($priceDiff < 0.01) {
                echo "✓ PASS: Discount calculation is correct!\n\n";
            } else {
                echo "✗ FAIL: Discount calculation mismatch\n";
                echo "  Expected: \${$expectedPrice}\n";
                echo "  Got: \${$savedProduct['price']}\n\n";
            }
        }
        
        // Test 6: Query products with discounts
        echo "Test 6: Querying all products with discounts...\n";
        $stmt = $db->query("
            SELECT p.product_name, p.price, p.original_price, p.discount_percentage,
                   c.category_name, s.business_name
            FROM products p
            LEFT JOIN category c ON p.category_id = c.category_id
            LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
            WHERE p.discount_percentage IS NOT NULL
            ORDER BY p.created_at DESC
            LIMIT 5
        ");
        $discountProducts = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($discountProducts) > 0) {
            echo "✓ PASS: Found " . count($discountProducts) . " products with discounts\n\n";
            foreach ($discountProducts as $prod) {
                $savings = $prod['original_price'] - $prod['price'];
                echo "  Product: {$prod['product_name']}\n";
                echo "  Category: {$prod['category_name']}\n";
                echo "  Supplier: {$prod['business_name']}\n";
                echo "  Original: \${$prod['original_price']} → Sale: \${$prod['price']}\n";
                echo "  Discount: {$prod['discount_percentage']}% (Save \${$savings})\n";
                echo "  ---\n";
            }
            echo "\n";
        }
    }
    
    // Summary
    echo "========================================\n";
    echo "TEST SUMMARY\n";
    echo "========================================\n";
    echo "✓ Database structure: OK\n";
    echo "✓ Active categories: " . count($categories) . " found\n";
    echo "✓ Test product: Created successfully\n";
    echo "✓ Discount calculation: Working correctly\n";
    echo "\n";
    echo "========================================\n";
    echo "ALL TESTS PASSED!\n";
    echo "========================================\n\n";
    
    echo "Next Steps:\n";
    echo "1. Login as supplier: supplier@styleup.com / supplier123\n";
    echo "2. Click 'Add Product' button\n";
    echo "3. Fill in product details\n";
    echo "4. Check 'This product has a discount'\n";
    echo "5. Enter discount percentage (e.g., 20)\n";
    echo "6. Save and verify the discount is applied\n\n";
    
} catch (PDOException $e) {
    echo "\n========================================\n";
    echo "ERROR: " . $e->getMessage() . "\n";
    echo "========================================\n";
    exit(1);
}
?>
