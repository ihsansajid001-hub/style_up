<?php
require_once 'config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // Get all products with images
    $stmt = $db->query("
        SELECT 
            product_id,
            name,
            LENGTH(main_image) as image_length,
            SUBSTRING(main_image, 1, 100) as image_preview
        FROM products 
        WHERE main_image IS NOT NULL 
        AND main_image != ''
        ORDER BY product_id
    ");
    
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $issues = [];
    foreach ($products as $product) {
        $image = $product['image_preview'];
        
        // Check for issues
        if (strpos($image, 'data:image/') === 0) {
            // It's a base64 image
            if ($product['image_length'] < 200) {
                $issues[] = [
                    'product_id' => $product['product_id'],
                    'name' => $product['name'],
                    'issue' => 'Base64 image too short (truncated)',
                    'length' => $product['image_length']
                ];
            } elseif (strpos($image, 'JTNDbXhmaWxl') !== false || strpos($image, 'RFWHRteGZpbGU') !== false) {
                $issues[] = [
                    'product_id' => $product['product_id'],
                    'name' => $product['name'],
                    'issue' => 'Base64 contains encoded XML/SVG data (invalid)',
                    'length' => $product['image_length']
                ];
            }
        }
    }
    
    echo json_encode([
        'success' => true,
        'total_products' => count($products),
        'products_with_issues' => count($issues),
        'issues' => $issues
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
