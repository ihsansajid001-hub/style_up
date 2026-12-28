<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (empty($data['name']) || empty($data['price']) || empty($data['category_id']) || !isset($data['quantity'])) {
        Response::error('Name, price, category, and quantity are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get supplier ID
    $stmt = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['id']]);
    $supplier = $stmt->fetch();
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    $supplierId = $supplier['supplier_id'];
    
    // Generate slug from name
    $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $data['name'])));
    $slug = $slug . '-' . time();
    
    // Handle image upload if base64 data is provided
    $imageUrl = null;
    $uploadedImages = [];
    
    if (!empty($data['image'])) {
        if (strpos($data['image'], 'data:image') === 0) {
            preg_match('/^data:image\/(\w+);base64,(.+)$/', $data['image'], $matches);
            if (count($matches) === 3) {
                $imageType = $matches[1];
                $imageData = base64_decode($matches[2]);
                
                $filename = 'product_' . time() . '_' . uniqid() . '.' . $imageType;
                $uploadDir = __DIR__ . '/../../../uploads/';
                $filePath = $uploadDir . $filename;
                
                if (!is_dir($uploadDir)) {
                    mkdir($uploadDir, 0755, true);
                }
                
                if (file_put_contents($filePath, $imageData)) {
                    $imageUrl = 'http://localhost/styleup/backend/uploads/' . $filename;
                }
            }
        } else {
            $imageUrl = $data['image'];
        }
    }
    
    // Handle multiple images (max 6)
    if (!empty($data['images']) && is_array($data['images'])) {
        if (count($data['images']) > 6) {
            Response::error('Maximum 6 images allowed per product', 400);
        }
        $uploadedImages = $data['images'];
    }
    
    // Calculate original_price if discount is provided
    $originalPrice = null;
    $discountPercentage = null;
    
    if (isset($data['discountPercentage']) && $data['discountPercentage'] > 0) {
        $discountPercentage = floatval($data['discountPercentage']);
        // Original price before discount
        $originalPrice = floatval($data['price']);
        // Calculate discounted price
        $discountedPrice = $originalPrice * (1 - ($discountPercentage / 100));
        $data['price'] = number_format($discountedPrice, 2, '.', '');
    }
    
    // Insert product
    $query = "
        INSERT INTO products (
            supplier_id, category_id, product_name, price, original_price, 
            discount_percentage, stock_quantity, description, status, 
            approval_status, created_at
        ) VALUES (
            :supplier_id, :category_id, :product_name, :price, :original_price,
            :discount_percentage, :stock_quantity, :description, :status,
            :approval_status, NOW()
        )
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute([
        'supplier_id' => $supplierId,
        'category_id' => $data['category_id'],
        'product_name' => $data['name'],
        'price' => $data['price'],
        'original_price' => $originalPrice,
        'discount_percentage' => $discountPercentage,
        'stock_quantity' => $data['quantity'],
        'description' => $data['description'] ?? '',
        'status' => strtoupper($data['status'] ?? 'ACTIVE'),
        'approval_status' => 'PENDING' // Supplier products need admin approval
    ]);
    
    $productId = $db->lastInsertId();
    
    // Insert primary image into product_images table
    if ($imageUrl) {
        $stmt = $db->prepare("
            INSERT INTO product_images (product_id, image_url, is_primary, display_order, created_at)
            VALUES (:product_id, :image_url, 1, 1, NOW())
        ");
        $stmt->execute([
            'product_id' => $productId,
            'image_url' => $imageUrl
        ]);
    }
    
    // Insert additional images (max 6 total)
    if (!empty($uploadedImages)) {
        $displayOrder = 2;
        foreach ($uploadedImages as $img) {
            if ($displayOrder > 6) break; // Enforce 6 image limit
            
            $imgUrl = null;
            if (strpos($img, 'data:image') === 0) {
                preg_match('/^data:image\/(\w+);base64,(.+)$/', $img, $matches);
                if (count($matches) === 3) {
                    $imageType = $matches[1];
                    $imageData = base64_decode($matches[2]);
                    $filename = 'product_' . $productId . '_' . time() . '_' . uniqid() . '.' . $imageType;
                    $uploadDir = __DIR__ . '/../../../uploads/';
                    $filePath = $uploadDir . $filename;
                    
                    if (file_put_contents($filePath, $imageData)) {
                        $imgUrl = 'http://localhost/styleup/backend/uploads/' . $filename;
                    }
                }
            } else {
                $imgUrl = $img;
            }
            
            if ($imgUrl) {
                $stmt = $db->prepare("
                    INSERT INTO product_images (product_id, image_url, is_primary, display_order, created_at)
                    VALUES (:product_id, :image_url, 0, :display_order, NOW())
                ");
                $stmt->execute([
                    'product_id' => $productId,
                    'image_url' => $imgUrl,
                    'display_order' => $displayOrder
                ]);
                $displayOrder++;
            }
        }
    }
    
    // Create notification for admin about new product submission
    $stmt = $db->prepare("
        INSERT INTO notifications (notification_type, message, product_id, is_read, created_at)
        VALUES ('NEW_PRODUCT_SUBMISSION', :message, :product_id, 0, NOW())
    ");
    $stmt->execute([
        'message' => "New product pending approval: {$data['name']} by supplier",
        'product_id' => $productId
    ]);
    
    // Log activity
    require_once __DIR__ . '/../../../includes/ActivityLogger.class.php';
    $logger = new ActivityLogger();
    $logger->logProductAction($userData['user_id'], 'supplier', 'created', $data['name']);
    
    Response::success([
        'id' => $productId,
        'imageUrl' => $imageUrl,
        'approval_status' => 'PENDING',
        'price' => $data['price'],
        'original_price' => $originalPrice,
        'discount_percentage' => $discountPercentage
    ], 'Product created successfully and pending approval');
    
} catch (Exception $e) {
    Response::error('Failed to create product: ' . $e->getMessage(), 500);
}
?>
