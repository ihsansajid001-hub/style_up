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
    if (empty($data['email']) || empty($data['password']) || empty($data['businessName'])) {
        Response::error('Email, password, and business name are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Start transaction
    $db->beginTransaction();
    
    try {
        // Check if email already exists
        $stmt = $db->prepare("SELECT user_id FROM users WHERE LOWER(email) = LOWER(:email)");
        $stmt->execute(['email' => $data['email']]);
        if ($stmt->fetch()) {
            throw new InvalidArgumentException('Email already registered');
        }
        
        // Create user account
        $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);
        $stmt = $db->prepare("
            INSERT INTO users (email, password, role, status, created_at)
            VALUES (:email, :password, 'SUPPLIER', 'ACTIVE', NOW())
        ");
        $stmt->execute([
            'email' => $data['email'],
            'password' => $hashedPassword
        ]);
        
        $userId = $db->lastInsertId();
        
        // Create supplier record
        $stmt = $db->prepare("
            INSERT INTO supplier (
                business_name, contact, user_id, 
                approval_status, approval_date, profile_picture
            ) VALUES (
                :business_name, :contact, :user_id,
                'APPROVED', NOW(), :profile_picture
            )
        ");
        $stmt->execute([
            'business_name' => $data['businessName'],
            'contact' => $data['phone'] ?? null,
            'user_id' => $userId,
            'profile_picture' => $data['profilePicture'] ?? null
        ]);
        
        $supplierId = $db->lastInsertId();
        
        $db->commit();
        
        Response::success([
            'id' => $supplierId,
            'userId' => $userId
        ], 'Supplier created successfully');
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Failed to create supplier: " . $e->getMessage());
    Response::serverError('Failed to create supplier');
}
?>
