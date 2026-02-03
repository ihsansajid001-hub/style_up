<?php
/**
 * Clean Corrupted Product Images
 * Identifies and optionally removes product images with invalid data URLs
 * Your product_images table stores image_url which should be either:
 * - HTTP URLs: http://localhost/styleup/backend/uploads/filename.ext
 * - Valid data URLs: data:image/png;base64,... (if stored as base64)
 */

require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "=== Product Images Analysis ===\n\n";
    
    // Find all product images
    $stmt = $db->query("
        SELECT pi.image_id, pi.product_id, pi.image_url, pi.is_primary, p.product_name 
        FROM product_images pi
        LEFT JOIN products p ON pi.product_id = p.product_id
        ORDER BY pi.product_id, pi.is_primary DESC
    ");
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $totalImages = count($images);
    $httpUrls = 0;
    $dataUrls = 0;
    $corruptedDataUrls = 0;
    $corruptedList = [];
    
    echo "Found $totalImages total images in product_images table\n\n";
    
    foreach ($images as $image) {
        $url = $image['image_url'];
        
        // Check URL type
        if (strpos($url, 'http://') === 0 || strpos($url, 'https://') === 0) {
            $httpUrls++;
            echo "✅ Image ID {$image['image_id']}: HTTP URL\n";
            echo "   Product: {$image['product_name']}\n";
            echo "   URL: " . substr($url, 0, 80) . "...\n\n";
        } elseif (strpos($url, 'data:image') === 0) {
            // It's a data URL - check if it's corrupted
            if (preg_match('/^data:image\/\w+;base64,(.+)$/', $url, $matches)) {
                $base64Data = $matches[1];
                $isCorrupted = false;
                $reason = '';
                
                // Check for corruption indicators
                if (strpos($base64Data, 'JTNDbXhmaWxl') !== false) {
                    $isCorrupted = true;
                    $reason = 'Contains URL-encoded XML (diagram file, not a photo)';
                } elseif (strpos($base64Data, 'RFWHRteGZpbGU') !== false) {
                    $isCorrupted = true;
                    $reason = 'Contains truncated/corrupted data markers';
                } elseif (strlen($base64Data) < 100) {
                    $isCorrupted = true;
                    $reason = 'Base64 data too short (incomplete)';
                } else {
                    // Try to decode
                    $decoded = base64_decode($base64Data, true);
                    if ($decoded === false) {
                        $isCorrupted = true;
                        $reason = 'Invalid base64 encoding';
                    } elseif (strlen($decoded) < 100) {
                        $isCorrupted = true;
                        $reason = 'Decoded data too small';
                    }
                }
                
                if ($isCorrupted) {
                    $corruptedDataUrls++;
                    $corruptedList[] = $image;
                    echo "❌ Image ID {$image['image_id']}: CORRUPTED DATA URL\n";
                    echo "   Product: {$image['product_name']}\n";
                    echo "   Primary: " . ($image['is_primary'] ? 'YES' : 'No') . "\n";
                    echo "   Reason: $reason\n";
                    echo "   Preview: " . substr($base64Data, 0, 50) . "...\n\n";
                } else {
                    $dataUrls++;
                    echo "✅ Image ID {$image['image_id']}: Valid data URL\n";
                    echo "   Product: {$image['product_name']}\n";
                    echo "   Size: " . strlen($base64Data) . " chars\n\n";
                }
            } else {
                $corruptedDataUrls++;
                $corruptedList[] = $image;
                echo "❌ Image ID {$image['image_id']}: INVALID DATA URL FORMAT\n";
                echo "   Product: {$image['product_name']}\n\n";
            }
        } else {
            echo "⚠️  Image ID {$image['image_id']}: Unknown format\n";
            echo "   Product: {$image['product_name']}\n";
            echo "   URL: " . substr($url, 0, 80) . "\n\n";
        }
    }
    
    echo "\n=== Summary ===\n";
    echo "Total images: $totalImages\n";
    echo "HTTP URLs (good): $httpUrls\n";
    echo "Valid data URLs: $dataUrls\n";
    echo "Corrupted data URLs: $corruptedDataUrls\n\n";
    
    if ($corruptedDataUrls > 0) {
        echo "=== Corrupted Images Found ===\n";
        foreach ($corruptedList as $img) {
            echo "- Image ID {$img['image_id']} for product '{$img['product_name']}'" . 
                 ($img['is_primary'] ? ' (PRIMARY)' : '') . "\n";
        }
        
        echo "\n⚠️  Do you want to delete these corrupted images? (y/n): ";
        $handle = fopen("php://stdin", "r");
        $line = fgets($handle);
        fclose($handle);
        
        if (trim(strtolower($line)) === 'y') {
            foreach ($corruptedList as $img) {
                $deleteStmt = $db->prepare("DELETE FROM product_images WHERE image_id = :image_id");
                $deleteStmt->execute(['image_id' => $img['image_id']]);
                echo "✅ Deleted image ID {$img['image_id']}\n";
            }
            echo "\n✅ Cleanup complete! $corruptedDataUrls corrupted images removed.\n";
            echo "⚠️  Note: Affected products will need new images uploaded.\n";
        } else {
            echo "\nNo changes made. Corrupted images remain in database.\n";
        }
    } else {
        echo "\n✅ All images are valid! No cleanup needed.\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
