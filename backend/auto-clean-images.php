<?php
/**
 * AUTOMATIC Image Cleanup - No prompts, just fixes
 */

require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "=== Auto-Cleaning Corrupted Images ===\n\n";
    
    // Find all corrupted images
    $stmt = $db->query("
        SELECT pi.image_id, pi.product_id, pi.image_url, pi.is_primary, p.product_name 
        FROM product_images pi
        LEFT JOIN products p ON pi.product_id = p.product_id
    ");
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $deleted = 0;
    
    foreach ($images as $image) {
        $url = $image['image_url'];
        $shouldDelete = false;
        
        // Check if it's a corrupted data URL
        if (strpos($url, 'data:image') === 0) {
            if (preg_match('/^data:image\/\w+;base64,(.+)$/', $url, $matches)) {
                $base64Data = $matches[1];
                
                // Check for corruption
                if (strpos($base64Data, 'JTNDbXhmaWxl') !== false ||
                    strpos($base64Data, 'RFWHRteGZpbGU') !== false ||
                    strpos($base64Data, 'diagrams.net') !== false ||
                    strlen($base64Data) < 100) {
                    $shouldDelete = true;
                }
            } else {
                $shouldDelete = true;
            }
        }
        
        if ($shouldDelete) {
            $deleteStmt = $db->prepare("DELETE FROM product_images WHERE image_id = :image_id");
            $deleteStmt->execute(['image_id' => $image['image_id']]);
            $deleted++;
            echo "✅ Deleted corrupted image for: {$image['product_name']}\n";
        }
    }
    
    echo "\n=== Done ===\n";
    echo "Deleted $deleted corrupted images\n";
    echo "Your database is now clean!\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
