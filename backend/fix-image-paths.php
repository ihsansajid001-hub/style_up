<?php
require_once __DIR__ . '/config/database.php';

echo "=== Fixing Image Paths ===\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Find all images with old path format
    $stmt = $db->query("
        SELECT image_id, image_url 
        FROM product_images 
        WHERE image_url LIKE '/styleup/backend/uploads/%'
    ");
    
    $images = $stmt->fetchAll();
    $count = count($images);
    
    echo "Found {$count} images with old path format\n\n";
    
    if ($count > 0) {
        foreach ($images as $image) {
            $oldUrl = $image['image_url'];
            // Convert: /styleup/backend/uploads/file.png
            // To: http://localhost/styleup-api/uploads/file.png
            $newUrl = str_replace('/styleup/backend/uploads/', 'http://localhost/styleup-api/uploads/', $oldUrl);
            
            $updateStmt = $db->prepare("UPDATE product_images SET image_url = ? WHERE image_id = ?");
            $updateStmt->execute([$newUrl, $image['image_id']]);
            
            echo "✅ Updated image {$image['image_id']}\n";
            echo "   Old: {$oldUrl}\n";
            echo "   New: {$newUrl}\n\n";
        }
        
        echo "✅ All image paths updated successfully!\n";
    } else {
        echo "No images need updating.\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}

echo "\n=== Done ===\n";
?>
