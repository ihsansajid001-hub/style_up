<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/ProductInput.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/ImageUpload.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    if (!$auth->verifyAdminToken($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    ProductInput::check($data);
    
    if (empty($data['id'])) {
        Response::error('Product ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Build update query dynamically
    $updateFields = [];
    $params = ['product_id' => $data['id']];
    
    if (isset($data['name'])) {
        $updateFields[] = "product_name = :product_name";
        $params['product_name'] = $data['name'];
    }
    
    if (isset($data['price'])) {
        $updateFields[] = "price = :price";
        $params['price'] = $data['price'];
    }
    
    if (isset($data['stock'])) {
        $updateFields[] = "stock_quantity = :stock_quantity";
        $params['stock_quantity'] = $data['stock'];
    }
    
    if (isset($data['description'])) {
        $updateFields[] = "description = :description";
        $params['description'] = $data['description'];
    }
    
    if (isset($data['status'])) {
        $updateFields[] = "status = :status";
        $params['status'] = ProductInput::status($data['status']);
    }
    
    if (isset($data['color'])) {
        $updateFields[] = "color = :color";
        $params['color'] = $data['color'];
    }
    
    if (isset($data['size'])) {
        $updateFields[] = "size = :size";
        $params['size'] = $data['size'];
    }
    
    if (isset($data['category_id'])) {
        $updateFields[] = "category_id = :category_id";
        $params['category_id'] = $data['category_id'];
    } elseif (isset($data['category'])) {
        // Get category ID from name
        $stmt = $db->prepare("SELECT category_id FROM category WHERE LOWER(category_name) = LOWER(:category_name)");
        $stmt->execute(['category_name' => $data['category']]);
        $category = $stmt->fetch();
        
        if ($category) {
            $updateFields[] = "category_id = :category_id";
            $params['category_id'] = $category['category_id'];
        }
    }
    
    if (!empty($updateFields)) {
        $query = "UPDATE products SET " . implode(', ', $updateFields) . " WHERE product_id = :product_id";
        $stmt = $db->prepare($query);
        $stmt->execute($params);
    }
    
    // Update product image if provided
    if (isset($data['image'])) {
        $imageUrl = $data['image'] ? ImageUpload::toUrl($data['image']) : null;
        
        if ($imageUrl) {
            // Check if primary image exists
            $stmt = $db->prepare("SELECT image_id FROM product_images WHERE product_id = :product_id AND is_primary = 1");
            $stmt->execute(['product_id' => $data['id']]);
            $existingImage = $stmt->fetch();
            
            if ($existingImage) {
                // Update existing image
                $stmt = $db->prepare("UPDATE product_images SET image_url = :image_url WHERE image_id = :image_id");
                $stmt->execute([
                    'image_url' => $imageUrl,
                    'image_id' => $existingImage['image_id']
                ]);
            } else {
                // Insert new image
                $stmt = $db->prepare("
                    INSERT INTO product_images (product_id, image_url, is_primary, display_order)
                    VALUES (:product_id, :image_url, 1, 1)
                ");
                $stmt->execute([
                    'product_id' => $data['id'],
                    'image_url' => $imageUrl
                ]);
            }
        }
    }
    
    Response::success(['id' => $data['id']], 'Product updated successfully');
    
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to update product: " . $e->getMessage());
    Response::serverError('Failed to update product');
}
?>
