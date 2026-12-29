<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/ImageUpload.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $adminData = (new Auth())->verifyAdmin();
    
    if (!$adminData) {
        Response::unauthorized('Admin authentication required');
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        Response::error('A name and a valid email are required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    $params = ['email' => $email, 'admin_id' => $adminData['admin_id']];
    
    $stmt = $db->prepare("SELECT admin_id FROM admin WHERE LOWER(email) = LOWER(:email) AND admin_id <> :admin_id");
    $stmt->execute($params);
    
    if ($stmt->fetch()) {
        Response::error('This email is already used by another admin', 409);
    }
    
    $picture = !empty($input['avatar']) ? ImageUpload::toUrl($input['avatar'], 'admin') : null;
    
    $stmt = $db->prepare("UPDATE admin SET name = :name, email = :email, profile_picture = :picture WHERE admin_id = :admin_id");
    $stmt->execute($params + ['name' => $name, 'picture' => $picture]);
    
    Response::success(['name' => $name, 'email' => $email, 'profile_picture' => $picture], 'Profile updated successfully');
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Update admin profile error: " . $e->getMessage());
    Response::serverError('Failed to update profile');
}
