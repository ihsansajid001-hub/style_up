<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/ProductInput.class.php';
require_once __DIR__ . '/../../../includes/ActivityLogger.class.php';
require_once __DIR__ . '/../../../includes/ImageUpload.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify supplier token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData || $userData['role'] !== 'SUPPLIER') {
        Response::error('Unauthorized - Supplier access required', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    ProductInput::check($data);
    
    if (empty($data['id'])) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Verify product belongs to this supplier
    $stmt = $db->prepare("
        SELECT p.product_id 
        FROM products p
        INNER JOIN supplier s ON p.supplier_id = s.supplier_id
        WHERE p.product_id = :product_id AND s.user_id = :user_id
        AND NOT EXISTS (SELECT 1 FROM trash t WHERE t.product_id = p.product_id AND t.restore_date IS NULL)
    ");
    $stmt->execute([
        'product_id' => $data['id'],
        'user_id' => $userData['id']
    ]);
    
    if (!$stmt->fetch()) {
        Response::error('Product not found or access denied', 403);
    }
    
    // Build update query dynamically
    $updates = [];
    $params = ['id' => $data['id']];
    
    // Calculate original_price and discount if discount is provided
    if (isset($data['price'], $data['discountPercentage']) && $data['discountPercentage'] > 0) {
        $discountPercentage = floatval($data['discountPercentage']);
        // Original price before discount
        $originalPrice = floatval($data['price']);
        // Calculate discounted price
        $discountedPrice = $originalPrice * (1 - ($discountPercentage / 100));
        $data['price'] = number_format($discountedPrice, 2, '.', '');
        $data['original_price'] = $originalPrice;
        $data['discount_percentage'] = $discountPercentage;
    } elseif (isset($data['price'])) {
        // New price without a discount, clear discount fields
        $data['original_price'] = null;
        $data['discount_percentage'] = null;
    }
    
    $allowedFields = ['product_name' => 'name', 'description' => 'description', 
                      'price' => 'price', 'original_price' => 'original_price', 
                      'discount_percentage' => 'discount_percentage', 
                      'stock_quantity' => 'quantity', 'category_id' => 'category_id', 
                      'status' => 'status'];
    
    foreach ($allowedFields as $dbField => $dataField) {
        if (array_key_exists($dataField, $data)) {
            $updates[] = "$dbField = :$dbField";
            $params[$dbField] = $dbField === 'status' ? ProductInput::status($data[$dataField]) : $data[$dataField];
        }
    }
    
    foreach (['color' => 'availableColors', 'size' => 'availableSizes'] as $dbField => $dataField) {
        if (isset($data[$dataField])) {
            $updates[] = "$dbField = :$dbField";
            $params[$dbField] = ProductInput::options($data[$dataField]);
        }
    }
    
    // The complete new list of images, the first one is the main image
    $images = null;
    if (isset($data['images']) && is_array($data['images'])) {
        if (count($data['images']) > 6) {
            Response::error('Maximum 6 images allowed per product', 400);
        }
        $images = array_map(function ($image) {
            return ImageUpload::toUrl($image);
        }, array_values($data['images']));
    }
    
    if (empty($updates) && $images === null) {
        Response::error('No fields to update', 400);
    }
    
    $updates[] = "updated_at = NOW()";
    
    $db->beginTransaction();
    
    $query = "UPDATE products SET " . implode(', ', $updates) . " WHERE product_id = :id";
    $stmt = $db->prepare($query);
    $stmt->execute($params);
    
    if ($images !== null) {
        $db->prepare("DELETE FROM product_images WHERE product_id = :product_id")->execute(['product_id' => $data['id']]);
        $stmt = $db->prepare("INSERT INTO product_images (product_id, image_url, is_primary, display_order)
                              VALUES (:product_id, :image_url, :is_primary, :display_order)");
        foreach ($images as $index => $url) {
            $stmt->execute([
                'product_id' => $data['id'],
                'image_url' => $url,
                'is_primary' => $index === 0 ? 1 : 0,
                'display_order' => $index + 1
            ]);
        }
    }
    
    $db->commit();
    
    (new ActivityLogger())->logProductAction($userData['user_id'], 'supplier', 'updated', $data['name'] ?? "#{$data['id']}");
    
    Response::success(null, 'Product updated successfully');
    
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Failed to update product: " . $e->getMessage());
    Response::serverError('Failed to update product');
}
?>
