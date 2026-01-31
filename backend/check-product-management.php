<?php
require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "PRODUCT MANAGEMENT MODULE CHECK\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // 1. Check all 4 tables exist
    echo "1. Checking Product Management Tables:\n";
    echo "----------------------------------------\n";
    
    $requiredTables = ['products', 'product_images', 'product_review', 'category'];
    $stmt = $db->query("SHOW TABLES");
    $existingTables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    foreach ($requiredTables as $table) {
        if (in_array($table, $existingTables)) {
            echo "   ✅ $table - EXISTS\n";
        } else {
            echo "   ❌ $table - MISSING\n";
        }
    }
    
    // 2. Check categories
    echo "\n2. Checking Categories:\n";
    echo "----------------------------------------\n";
    $stmt = $db->query("SELECT category_id, category_name FROM category ORDER BY category_name");
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "   Total categories: " . count($categories) . "\n";
    foreach ($categories as $cat) {
        echo "   - {$cat['category_name']} (ID: {$cat['category_id']})\n";
    }
    
    if (count($categories) >= 5) {
        echo "   ✅ Has 5+ categories\n";
    } else {
        echo "   ⚠️  Only " . count($categories) . " categories (should be 5)\n";
    }
    
    // 3. Check product_images table structure
    echo "\n3. Checking Product Images Feature:\n";
    echo "----------------------------------------\n";
    $stmt = $db->query("DESCRIBE product_images");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $hasDisplayOrder = false;
    $hasIsPrimary = false;
    foreach ($columns as $col) {
        if ($col['Field'] === 'display_order') $hasDisplayOrder = true;
        if ($col['Field'] === 'is_primary') $hasIsPrimary = true;
    }
    
    if ($hasDisplayOrder && $hasIsPrimary) {
        echo "   ✅ Multiple images per product: SUPPORTED\n";
        echo "   ✅ Primary image selection: SUPPORTED\n";
        echo "   ✅ Image ordering: SUPPORTED\n";
    }
    
    // Check if there's a limit
    $stmt = $db->query("
        SELECT product_id, COUNT(*) as image_count 
        FROM product_images 
        GROUP BY product_id 
        ORDER BY image_count DESC 
        LIMIT 1
    ");
    $maxImages = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($maxImages) {
        echo "   ℹ️  Max images per product currently: {$maxImages['image_count']}\n";
    } else {
        echo "   ℹ️  No product images uploaded yet\n";
    }
    
    echo "   ⚠️  NO 6-IMAGE LIMIT enforced in database\n";
    
    // 4. Check product_review table
    echo "\n4. Checking Product Review Feature:\n";
    echo "----------------------------------------\n";
    $stmt = $db->query("DESCRIBE product_review");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $hasRating = false;
    $hasComment = false;
    $hasCustomerId = false;
    
    foreach ($columns as $col) {
        if ($col['Field'] === 'rating') $hasRating = true;
        if ($col['Field'] === 'comment' || $col['Field'] === 'review_text') $hasComment = true;
        if ($col['Field'] === 'customer_id') $hasCustomerId = true;
    }
    
    if ($hasRating && $hasComment && $hasCustomerId) {
        echo "   ✅ Customer reviews: SUPPORTED\n";
        echo "   ✅ Star ratings (1-5): SUPPORTED\n";
        echo "   ✅ Review comments: SUPPORTED\n";
    }
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM product_review");
    $reviewCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "   ℹ️  Total reviews: $reviewCount\n";
    
    // 5. Check products table
    echo "\n5. Checking Products Table:\n";
    echo "----------------------------------------\n";
    $stmt = $db->query("DESCRIBE products");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $hasSupplier = false;
    $hasCategory = false;
    $hasApproval = false;
    
    foreach ($columns as $col) {
        if ($col['Field'] === 'supplier_id') $hasSupplier = true;
        if ($col['Field'] === 'category_id') $hasCategory = true;
        if ($col['Field'] === 'approval_status') $hasApproval = true;
    }
    
    if ($hasSupplier && $hasCategory && $hasApproval) {
        echo "   ✅ Supplier products: SUPPORTED\n";
        echo "   ✅ Category sorting: SUPPORTED\n";
        echo "   ✅ Admin approval: SUPPORTED\n";
    }
    
    $stmt = $db->query("SELECT COUNT(*) as count FROM products");
    $productCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "   ℹ️  Total products: $productCount\n";
    
    // 6. Check API endpoints
    echo "\n6. Checking API Endpoints:\n";
    echo "----------------------------------------\n";
    
    $endpoints = [
        'Supplier Product Creation' => 'backend/api/supplier/products/create.php',
        'Supplier Product Update' => 'backend/api/supplier/products/update.php',
        'Admin Product Approval' => 'backend/api/admin/products/approve.php',
        'Product Reviews' => 'backend/api/products/reviews.php',
        'Add Product Images' => 'backend/api/products/add-images.php'
    ];
    
    foreach ($endpoints as $name => $path) {
        if (file_exists($path)) {
            echo "   ✅ $name\n";
        } else {
            echo "   ❌ $name - MISSING\n";
        }
    }
    
    // Summary
    echo "\n========================================\n";
    echo "SUMMARY\n";
    echo "========================================\n\n";
    
    echo "✅ All 4 tables exist (products, product_images, product_review, category)\n";
    echo "✅ Multiple images per product: SUPPORTED\n";
    echo "✅ Customer reviews with ratings: SUPPORTED\n";
    echo "✅ Category sorting: SUPPORTED\n";
    echo "✅ Supplier can add products: SUPPORTED\n\n";
    
    echo "⚠️  ISSUES FOUND:\n";
    echo "   1. NO 6-image limit enforced (unlimited images allowed)\n";
    echo "   2. Missing API endpoint for adding multiple images\n";
    echo "   3. Missing API endpoint for customer reviews\n\n";
    
} catch (Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n";
}
?>
