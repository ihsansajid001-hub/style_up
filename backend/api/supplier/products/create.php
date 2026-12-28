<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/ProductInput.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';
require_once __DIR__ . '/../../../includes/ImageUpload.class.php';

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
    
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    ProductInput::check($data);
    
    // Validate required fields
    if (empty($data['name']) || empty($data['price']) || empty($data['category_id']) || !isset($data['quantity'])) {
        Response::error('Name, price, category, and quantity are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get supplier ID
    $stmt = $db->prepare("SELECT supplier_id, approval_status FROM supplier WHERE user_id = :user_id");
    $stmt->execute(['user_id' => $userData['id']]);
    $supplier = $stmt->fetch();
    
    if (!$supplier) {
        Response::error('Supplier not found', 404);
    }
    
    if ($supplier['approval_status'] !== 'APPROVED') {
        Response::forbidden('Your supplier account is not approved yet');
    }
    
    $supplierId = $supplier['supplier_id'];
    
    // Check and save images before touching the database (max 6 in total)
    $images = !empty($data['images']) && is_array($data['images']) ? $data['images'] : [];
    
    if (count($images) + (empty($data['image']) ? 0 : 1) > 6) {
        Response::error('Maximum 6 images allowed per product', 400);
    }
    
    $imageUrl = !empty($data['image']) ? ImageUpload::toUrl($data['image']) : null;
    $additionalUrls = array_map(function ($image) {
        return ImageUpload::toUrl($image);
    }, $images);
    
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
            approval_status, color, size, created_at
        ) VALUES (
            :supplier_id, :category_id, :product_name, :price, :original_price,
            :discount_percentage, :stock_quantity, :description, :status,
            :approval_status, :color, :size, NOW()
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
        'status' => ProductInput::status($data['status'] ?? 'ACTIVE'),
        'color' => ProductInput::options($data['availableColors'] ?? null),
        'size' => ProductInput::options($data['availableSizes'] ?? null),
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
    
    // Insert additional images
    foreach ($additionalUrls as $index => $url) {
        $stmt = $db->prepare("
            INSERT INTO product_images (product_id, image_url, is_primary, display_order, created_at)
            VALUES (:product_id, :image_url, :is_primary, :display_order, NOW())
        ");
        $stmt->execute([
            'product_id' => $productId,
            'image_url' => $url,
            'is_primary' => !$imageUrl && $index === 0 ? 1 : 0,
            'display_order' => $index + 2
        ]);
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
    
} catch (InvalidArgumentException $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to create product: " . $e->getMessage());
    Response::serverError('Failed to create product');
}
?>
