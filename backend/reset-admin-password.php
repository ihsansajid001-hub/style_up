<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // New password
    $newPassword = 'Admin@123';
    $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
    
    // Update both admin accounts
    $stmt = $db->prepare("UPDATE admin SET password = :password WHERE email IN ('admin1@styleup.com', 'admin2@styleup.com')");
    $stmt->execute(['password' => $hashedPassword]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Admin passwords reset successfully',
        'credentials' => [
            'email' => 'admin1@styleup.com or admin2@styleup.com',
            'password' => $newPassword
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
