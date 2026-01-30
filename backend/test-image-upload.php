<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/Auth.class.php';

echo "=== Testing Image Upload Functionality ===\n\n";

// Test 1: Check if uploads directory exists and is writable
echo "1. Checking uploads directory...\n";
$uploadDir = __DIR__ . '/uploads/';
if (!is_dir($uploadDir)) {
    echo "   ❌ Uploads directory does not exist. Creating...\n";
    mkdir($uploadDir, 0755, true);
    echo "   ✅ Created uploads directory\n";
} else {
    echo "   ✅ Uploads directory exists\n";
}

if (is_writable($uploadDir)) {
    echo "   ✅ Uploads directory is writable\n";
} else {
    echo "   ❌ Uploads directory is NOT writable\n";
    echo "   Fix: chmod 755 " . $uploadDir . "\n";
}

// Test 2: Test base64 image processing
echo "\n2. Testing base64 image processing...\n";
$testBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

preg_match('/^data:image\/(\w+);base64,(.+)$/', $testBase64, $matches);
if (count($matches) === 3) {
    echo "   ✅ Base64 pattern matching works\n";
    echo "   Image type: " . $matches[1] . "\n";
    
    $imageData = base64_decode($matches[2]);
    if ($imageData !== false) {
        echo "   ✅ Base64 decoding works\n";
        echo "   Decoded size: " . strlen($imageData) . " bytes\n";
        
        // Test file write
        $testFilename = 'test_' . time() . '.png';
        $testPath = $uploadDir . $testFilename;
        
        if (file_put_contents($testPath, $imageData)) {
            echo "   ✅ Test image saved successfully: " . $testFilename . "\n";
            
            // Clean up test file
            unlink($testPath);
            echo "   ✅ Test file cleaned up\n";
        } else {
            echo "   ❌ Failed to save test image\n";
        }
    } else {
        echo "   ❌ Base64 decoding failed\n";
    }
} else {
    echo "   ❌ Base64 pattern matching failed\n";
}

// Test 3: Check database connection and tables
echo "\n3. Checking database...\n";
try {
    $db = Database::getInstance()->getConnection();
    echo "   ✅ Database connection successful\n";
    
    // Check if products table exists
    $stmt = $db->query("SHOW TABLES LIKE 'products'");
    if ($stmt->rowCount() > 0) {
        echo "   ✅ Products table exists\n";
    } else {
        echo "   ❌ Products table does not exist\n";
    }
    
    // Check if product_images table exists
    $stmt = $db->query("SHOW TABLES LIKE 'product_images'");
    if ($stmt->rowCount() > 0) {
        echo "   ✅ Product_images table exists\n";
        
        // Check table structure
        $stmt = $db->query("DESCRIBE product_images");
        $columns = $stmt->fetchAll(PDO::FETCH_COLUMN);
        echo "   Columns: " . implode(', ', $columns) . "\n";
    } else {
        echo "   ❌ Product_images table does not exist\n";
    }
    
    // Check if categories exist
    $stmt = $db->query("SELECT COUNT(*) as count FROM category");
    $result = $stmt->fetch();
    echo "   Categories in database: " . $result['count'] . "\n";
    
    if ($result['count'] > 0) {
        echo "   ✅ Categories available\n";
        $stmt = $db->query("SELECT category_name FROM category LIMIT 5");
        $categories = $stmt->fetchAll(PDO::FETCH_COLUMN);
        echo "   Sample categories: " . implode(', ', $categories) . "\n";
    } else {
        echo "   ⚠️  No categories found\n";
    }
    
    // Check if suppliers exist
    $stmt = $db->query("SELECT COUNT(*) as count FROM supplier WHERE approval_status = 'APPROVED'");
    $result = $stmt->fetch();
    echo "   Approved suppliers: " . $result['count'] . "\n";
    
    if ($result['count'] === 0) {
        echo "   ⚠️  No approved suppliers (products will be created without supplier)\n";
    }
    
} catch (Exception $e) {
    echo "   ❌ Database error: " . $e->getMessage() . "\n";
}

// Test 4: Simulate product creation with image
echo "\n4. Simulating product creation with image...\n";
try {
    $db = Database::getInstance()->getConnection();
    
    // Get a category
    $stmt = $db->query("SELECT category_id, category_name FROM category LIMIT 1");
    $category = $stmt->fetch();
    
    if (!$category) {
        echo "   ❌ No category available for test\n";
    } else {
        echo "   Using category: " . $category['category_name'] . "\n";
        
        // Get supplier (optional)
        $stmt = $db->query("SELECT supplier_id FROM supplier WHERE approval_status = 'APPROVED' LIMIT 1");
        $supplier = $stmt->fetch();
        $supplierId = $supplier['supplier_id'] ?? null;
        
        // Create test product
        $testProductName = 'TEST_IMAGE_UPLOAD_' . time();
        $stmt = $db->prepare("
            INSERT INTO products (
                product_name, price, stock_quantity, description,
                status, approval_status, category_id, supplier_id,
                sales_count, created_at
            ) VALUES (
                :product_name, :price, :stock_quantity, :description,
                :status, :approval_status, :category_id, :supplier_id,
                0, NOW()
            )
        ");
        
        $stmt->execute([
            'product_name' => $testProductName,
            'price' => 99.99,
            'stock_quantity' => 10,
            'description' => 'Test product for image upload verification',
            'status' => 'ACTIVE',
            'approval_status' => 'APPROVED',
            'category_id' => $category['category_id'],
            'supplier_id' => $supplierId
        ]);
        
        $productId = $db->lastInsertId();
        echo "   ✅ Test product created with ID: " . $productId . "\n";
        
        // Process and save test image
        $imageData = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $filename = 'product_' . time() . '_' . uniqid() . '.png';
        $filePath = $uploadDir . $filename;
        
        if (file_put_contents($filePath, $imageData)) {
            $imageUrl = '/styleup/backend/uploads/' . $filename;
            echo "   ✅ Image file saved: " . $filename . "\n";
            
            // Insert into product_images table
            $stmt = $db->prepare("
                INSERT INTO product_images (product_id, image_url, is_primary, display_order)
                VALUES (:product_id, :image_url, 1, 1)
            ");
            
            $stmt->execute([
                'product_id' => $productId,
                'image_url' => $imageUrl
            ]);
            
            echo "   ✅ Image URL saved to database: " . $imageUrl . "\n";
            
            // Verify the data was saved
            $stmt = $db->prepare("
                SELECT pi.image_url, p.product_name 
                FROM product_images pi
                JOIN products p ON pi.product_id = p.product_id
                WHERE pi.product_id = :product_id
            ");
            $stmt->execute(['product_id' => $productId]);
            $result = $stmt->fetch();
            
            if ($result) {
                echo "   ✅ Verification: Image retrieved from database\n";
                echo "   Product: " . $result['product_name'] . "\n";
                echo "   Image URL: " . $result['image_url'] . "\n";
                echo "   File exists: " . (file_exists($filePath) ? 'Yes' : 'No') . "\n";
            } else {
                echo "   ❌ Failed to retrieve image from database\n";
            }
            
            // Clean up test data
            echo "\n   Cleaning up test data...\n";
            $db->prepare("DELETE FROM product_images WHERE product_id = :product_id")->execute(['product_id' => $productId]);
            $db->prepare("DELETE FROM products WHERE product_id = :product_id")->execute(['product_id' => $productId]);
            unlink($filePath);
            echo "   ✅ Test data cleaned up\n";
            
        } else {
            echo "   ❌ Failed to save image file\n";
        }
    }
    
} catch (Exception $e) {
    echo "   ❌ Error during simulation: " . $e->getMessage() . "\n";
}

echo "\n=== Test Complete ===\n";
echo "\nSummary:\n";
echo "- If all tests passed (✅), image upload is working correctly\n";
echo "- Images are saved to: " . $uploadDir . "\n";
echo "- Image URLs are stored in the product_images table\n";
echo "- You can now create products with images through the admin panel\n";
?>
