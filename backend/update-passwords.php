<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // Update admin passwords to admin123
    $adminPassword = 'admin123';
    $hashedAdminPassword = password_hash($adminPassword, PASSWORD_DEFAULT);
    
    $stmt = $db->prepare("UPDATE admin SET password = :password WHERE email IN ('admin1@styleup.com', 'admin2@styleup.com')");
    $stmt->execute(['password' => $hashedAdminPassword]);
    $adminUpdated = $stmt->rowCount();
    
    // Update supplier password to sup12345
    $supplierPassword = 'sup12345';
    $hashedSupplierPassword = password_hash($supplierPassword, PASSWORD_DEFAULT);
    
    $stmt = $db->prepare("UPDATE users SET password = :password WHERE email = 'supplier@styleup.com'");
    $stmt->execute(['password' => $hashedSupplierPassword]);
    $supplierUpdated = $stmt->rowCount();
    
    echo json_encode([
        'success' => true,
        'message' => 'Passwords updated successfully',
        'updated' => [
            'admins' => $adminUpdated,
            'suppliers' => $supplierUpdated
        ],
        'credentials' => [
            'admin' => [
                'email' => 'admin1@styleup.com or admin2@styleup.com',
                'password' => $adminPassword,
                'login_url' => 'http://localhost:5174/admin'
            ],
            'supplier' => [
                'email' => 'supplier@styleup.com',
                'password' => $supplierPassword,
                'login_url' => 'http://localhost:5174/login'
            ]
        ]
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>
