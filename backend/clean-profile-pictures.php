<?php
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // Clean invalid profile pictures from users table
    $stmt = $db->prepare("
        UPDATE users 
        SET profile_picture = NULL 
        WHERE profile_picture IS NOT NULL 
        AND profile_picture != ''
        AND profile_picture NOT LIKE 'http%'
        AND profile_picture NOT LIKE '/uploads/%'
    ");
    $usersUpdated = $stmt->execute();
    $usersCount = $stmt->rowCount();
    
    // Clean invalid profile pictures from customer table
    $stmt = $db->prepare("
        UPDATE customer 
        SET profile_picture = NULL 
        WHERE profile_picture IS NOT NULL 
        AND profile_picture != ''
        AND profile_picture NOT LIKE 'http%'
        AND profile_picture NOT LIKE '/uploads/%'
    ");
    $customersUpdated = $stmt->execute();
    $customersCount = $stmt->rowCount();
    
    // Clean invalid profile pictures from supplier table
    $stmt = $db->prepare("
        UPDATE supplier 
        SET profile_picture = NULL 
        WHERE profile_picture IS NOT NULL 
        AND profile_picture != ''
        AND profile_picture NOT LIKE 'http%'
        AND profile_picture NOT LIKE '/uploads/%'
    ");
    $suppliersUpdated = $stmt->execute();
    $suppliersCount = $stmt->rowCount();
    
    echo json_encode([
        'success' => true,
        'message' => 'Profile pictures cleaned successfully',
        'cleaned' => [
            'users' => $usersCount,
            'customers' => $customersCount,
            'suppliers' => $suppliersCount,
            'total' => $usersCount + $customersCount + $suppliersCount
        ]
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_PRETTY_PRINT);
}
?>
