<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>Product Images Diagnostic</h2>";
    echo "<style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #4CAF50; color: white; }
        .error { color: red; }
        .warning { color: orange; }
        .success { color: green; }
    </style>";
    
    // Get all products with their images
    $query = "
        SELECT 
            p.product_id,
            p.product_name,
            pi.image_url,
            pi.is_primary,
            LENGTH(pi.image_url) as image_length
        FROM products p
        LEFT JOIN product_images pi ON p.product_id = pi.product_id
        WHERE p.approval_status = 'approved'
        ORDER BY p.product_id
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute();
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<table>";
    echo "<tr>
            <th>Product ID</th>
            <th>Product Name</th>
            <th>Has Image</th>
            <th>Is Primary</th>
            <th>Image Type</th>
            <th>Image Length</th>
            <th>Status</th>
          </tr>";
    
    $totalProducts = 0;
    $productsWithImages = 0;
    $productsWithValidImages = 0;
    $productsWithInvalidImages = 0;
    
    foreach ($results as $row) {
        $totalProducts++;
        $hasImage = !empty($row['image_url']);
        $imageType = 'None';
        $status = '<span class="error">No Image</span>';
        
        if ($hasImage) {
            $productsWithImages++;
            $imageUrl = $row['image_url'];
            
            // Check image type
            if (strpos($imageUrl, 'data:image/') === 0) {
                $imageType = 'Base64';
                
                // Validate base64
                if (preg_match('/^data:image\/(png|jpg|jpeg|gif|webp);base64,/', $imageUrl)) {
                    $base64Data = explode(',', $imageUrl)[1] ?? '';
                    if (strlen($base64Data) > 100) {
                        $status = '<span class="success">Valid Base64</span>';
                        $productsWithValidImages++;
                    } else {
                        $status = '<span class="error">Invalid/Incomplete Base64</span>';
                        $productsWithInvalidImages++;
                    }
                } else {
                    $status = '<span class="error">Malformed Base64</span>';
                    $productsWithInvalidImages++;
                }
            } elseif (strpos($imageUrl, 'http://') === 0 || strpos($imageUrl, 'https://') === 0) {
                $imageType = 'URL';
                $status = '<span class="success">Valid URL</span>';
                $productsWithValidImages++;
            } elseif (strpos($imageUrl, '/') === 0 || strpos($imageUrl, 'uploads/') === 0) {
                $imageType = 'Path';
                $status = '<span class="success">Valid Path</span>';
                $productsWithValidImages++;
            } else {
                $imageType = 'Unknown';
                $status = '<span class="warning">Unknown Format</span>';
            }
        }
        
        echo "<tr>";
        echo "<td>{$row['product_id']}</td>";
        echo "<td>{$row['product_name']}</td>";
        echo "<td>" . ($hasImage ? 'Yes' : 'No') . "</td>";
        echo "<td>" . ($row['is_primary'] ? 'Yes' : 'No') . "</td>";
        echo "<td>{$imageType}</td>";
        echo "<td>" . ($row['image_length'] ?? 0) . " chars</td>";
        echo "<td>{$status}</td>";
        echo "</tr>";
    }
    
    echo "</table>";
    
    echo "<h3>Summary</h3>";
    echo "<ul>";
    echo "<li>Total Products: {$totalProducts}</li>";
    echo "<li>Products with Images: {$productsWithImages}</li>";
    echo "<li>Products with Valid Images: {$productsWithValidImages}</li>";
    echo "<li>Products with Invalid Images: {$productsWithInvalidImages}</li>";
    echo "<li>Products without Images: " . ($totalProducts - $productsWithImages) . "</li>";
    echo "</ul>";
    
} catch (Exception $e) {
    echo "<p class='error'>Error: " . $e->getMessage() . "</p>";
}
?>
