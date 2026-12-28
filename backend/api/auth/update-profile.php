<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Auth.class.php';
require_once __DIR__ . '/../../includes/ActivityLogger.class.php';
require_once __DIR__ . '/../../includes/ImageUpload.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $auth = new Auth();
    $userData = $auth->validateToken();
    
    if (!$userData) {
        Response::unauthorized('Invalid or expired token');
    }
    
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $db = Database::getInstance()->getConnection();
    
    // Email is the login name, so it cannot be changed here.
    // Postal addresses are managed through the address endpoints.
    $isSupplier = $userData['role'] === 'SUPPLIER';
    $table = $isSupplier ? 'supplier' : 'customer';
    $columns = $isSupplier
        ? ['name' => 'business_name', 'phone' => 'contact']
        : ['name' => 'full_name', 'phone' => 'phone'];
    
    $updates = [];
    $params = ['user_id' => $userData['user_id']];
    
    if (isset($input['name'])) {
        $name = trim($input['name']);
        if ($name === '' || strlen($name) > 255) {
            Response::error('Please enter a valid name', 400);
        }
        $updates[] = "{$columns['name']} = :name";
        $params['name'] = $name;
    }
    
    if (isset($input['phone'])) {
        $phone = trim($input['phone']);
        if (strlen($phone) > 20) {
            Response::error('Phone number is too long', 400);
        }
        $updates[] = "{$columns['phone']} = :phone";
        $params['phone'] = $phone === '' ? null : $phone;
    }
    
    // A new picture as data URL, or an empty value to remove it
    $picture = null;
    if (array_key_exists('avatar', $input)) {
        $picture = $input['avatar'] ? ImageUpload::toUrl($input['avatar'], 'profile') : null;
        $updates[] = "profile_picture = :picture";
        $params['picture'] = $picture;
    }
    
    if (empty($updates)) {
        Response::error('No fields to update', 400);
    }
    
    $stmt = $db->prepare("UPDATE $table SET " . implode(', ', $updates) . " WHERE user_id = :user_id");
    $stmt->execute($params);
    
    // The login and the admin screens read the picture from the users table
    if (array_key_exists('avatar', $input)) {
        $db->prepare("UPDATE users SET profile_picture = :picture WHERE user_id = :user_id")
            ->execute(['picture' => $picture, 'user_id' => $userData['user_id']]);
    }
    
    (new ActivityLogger())->logUserActivity($userData['user_id'], 'PROFILE_UPDATED', 'Profile updated');
    
    Response::success(array_key_exists('avatar', $input) ? ['avatar' => $picture] : null, 'Profile updated successfully');
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log("Update profile error: " . $e->getMessage());
    Response::serverError('Failed to update profile');
}
