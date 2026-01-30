<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // New password for supplier
    $newPassword = 'Supplier@123';
    $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
    
    // Update supplier account password
    $stmt = $db->prepare("UPDATE users SET password = :password WHERE email = 'supplier@styleup.com'");
    $stmt->execute(['password' => $hashedPassword]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Supplier password reset successfully',
        'credentials' => [
            'email' => 'supplier@styleup.com',
            'password' => $newPassword,
            'login_url' => 'http://localhost:5174/login',
            'note' => 'Supplier can login with these credentials'
        ],
        'updated_count' => $stmt->rowCount()
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>
