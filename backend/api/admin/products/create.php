<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (empty($data['name']) || empty($data['price']) || empty($data['category'])) {
        Response::error('Name, price, and category are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Get category ID
    $stmt = $db->prepare("SELECT category_id FROM category WHERE category_name = :category_name");
    $stmt->execute(['category_name' => $data['category']]);
    $category = $stmt->fetch();
    
    if (!$category) {
        Response::error('Invalid category', 400);
    }
    
    // Get supplier ID (use first supplier if not specified)
    $supplierId = null;
    if (isset($data['supplierId'])) {
        $supplierId = $data['supplierId'];
    } else {
        $stmt = $db->prepare("SELECT supplier_id FROM supplier WHERE approval_status = 'APPROVED' LIMIT 1");
        $stmt->execute();
        $supplier = $stmt->fetch();
        $supplierId = $supplier['supplier_id'] ?? null;
    }
    
    // Handle image upload if base64 data is provided
    $imageUrl = null;
    if (!empty($data['image'])) {
        // Check if it's a base64 image
        if (strpos($data['image'], 'data:image') === 0) {
            // Extract base64 data
            preg_match('/^data:image\/(\w+);base64,(.+)$/', $data['image'], $matches);
            if (count($matches) === 3) {
                $imageType = $matches[1];
                $imageData = base64_decode($matches[2]);
                
                // Generate unique filename
                $filename = 'product_' . time() . '_' . uniqid() . '.' . $imageType;
                $uploadDir = __DIR__ . '/../../../uploads/';
                $filePath = $uploadDir . $filename;
                
                // Create uploads directory if it doesn't exist
                if (!is_dir($uploadDir)) {
                    mkdir($uploadDir, 0755, true);
                }
                
                // Save file
                if (file_put_contents($filePath, $imageData)) {
                    $imageUrl = 'http://localhost/styleup-api/uploads/' . $filename;
                }
            }
        } else {
            // It's already a URL
            $imageUrl = $data['image'];
        }
    }
    
    // Insert product
    $query = "
        INSERT INTO products (
            product_name, price, stock_quantity, description, 
            status, approval_status, category_id, supplier_id,
            color, size, sales_count, created_at
        ) VALUES (
            :product_name, :price, :stock_quantity, :description,
            :status, :approval_status, :category_id, :supplier_id,
            :color, :size, 0, NOW()
        )
    ";
    
    $stmt = $db->prepare($query);
    $stmt->execute([
        'product_name' => $data['name'],
        'price' => $data['price'],
        'stock_quantity' => $data['stock'] ?? 0,
        'description' => $data['description'] ?? '',
        'status' => strtoupper($data['status'] ?? 'ACTIVE'),
        'approval_status' => 'APPROVED', // Admin-created products are auto-approved
        'category_id' => $category['category_id'],
        'supplier_id' => $supplierId,
        'color' => $data['color'] ?? null,
        'size' => $data['size'] ?? null
    ]);
    
    $productId = $db->lastInsertId();
    
    // Add product image if we have a URL
    if ($imageUrl) {
        $stmt = $db->prepare("
            INSERT INTO product_images (product_id, image_url, is_primary, display_order)
            VALUES (:product_id, :image_url, 1, 1)
        ");
        $stmt->execute([
            'product_id' => $productId,
            'image_url' => $imageUrl
        ]);
    }
    
    Response::success(['id' => $productId, 'imageUrl' => $imageUrl], 'Product created successfully');
    
} catch (Exception $e) {
    Response::error('Failed to create product: ' . $e->getMessage(), 500);
}
?>
