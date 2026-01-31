<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify token (supplier or admin)
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    $userData = $auth->verifyToken($token);
    
    if (!$userData) {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['product_id']) || empty($data['images'])) {
        Response::error('Product ID and images are required', 400);
    }
    
    if (!is_array($data['images'])) {
        Response::error('Images must be an array', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Check if product exists and belongs to supplier (if supplier)
    if ($userData['role'] === 'SUPPLIER') {
        $stmt = $db->prepare("
            SELECT p.product_id 
            FROM products p
            INNER JOIN supplier s ON p.supplier_id = s.supplier_id
            WHERE p.product_id = :product_id AND s.user_id = :user_id
        ");
        $stmt->execute([
            'product_id' => $data['product_id'],
            'user_id' => $userData['user_id']
        ]);
        
        if (!$stmt->fetch()) {
            Response::error('Product not found or access denied', 404);
        }
    }
    
    // Check current image count (MAX 6 IMAGES)
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM product_images WHERE product_id = :product_id");
    $stmt->execute(['product_id' => $data['product_id']]);
    $currentCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    $newImageCount = count($data['images']);
    $totalCount = $currentCount + $newImageCount;
    
    if ($totalCount > 6) {
        Response::error("Cannot add $newImageCount images. Maximum 6 images allowed per product. Current: $currentCount", 400);
    }
    
    $uploadedImages = [];
    $uploadDir = __DIR__ . '/../../uploads/';
    
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    $db->beginTransaction();
    
    foreach ($data['images'] as $index => $imageData) {
        $imageUrl = null;
        
        // Handle base64 image
        if (strpos($imageData, 'data:image') === 0) {
            preg_match('/^data:image\/(\w+);base64,(.+)$/', $imageData, $matches);
            if (count($matches) === 3) {
                $imageType = $matches[1];
                $imageContent = base64_decode($matches[2]);
                
                $filename = 'product_' . $data['product_id'] . '_' . time() . '_' . uniqid() . '.' . $imageType;
                $filePath = $uploadDir . $filename;
                
                if (file_put_contents($filePath, $imageContent)) {
                    $imageUrl = 'http://localhost/styleup/backend/uploads/' . $filename;
                }
            }
        } else {
            $imageUrl = $imageData;
        }
        
        if ($imageUrl) {
            // Set first image as primary if no primary exists
            $isPrimary = 0;
            if ($currentCount == 0 && $index == 0) {
                $isPrimary = 1;
            }
            
            $displayOrder = $currentCount + $index + 1;
            
            $stmt = $db->prepare("
                INSERT INTO product_images (product_id, image_url, is_primary, display_order, created_at)
                VALUES (:product_id, :image_url, :is_primary, :display_order, NOW())
            ");
            $stmt->execute([
                'product_id' => $data['product_id'],
                'image_url' => $imageUrl,
                'is_primary' => $isPrimary,
                'display_order' => $displayOrder
            ]);
            
            $uploadedImages[] = [
                'image_id' => $db->lastInsertId(),
                'image_url' => $imageUrl,
                'is_primary' => $isPrimary,
                'display_order' => $displayOrder
            ];
        }
    }
    
    $db->commit();
    
    Response::success([
        'uploaded' => count($uploadedImages),
        'total_images' => $currentCount + count($uploadedImages),
        'max_allowed' => 6,
        'images' => $uploadedImages
    ], 'Images uploaded successfully');
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Add images error: " . $e->getMessage());
    Response::serverError('Failed to upload images: ' . $e->getMessage());
}
?>
