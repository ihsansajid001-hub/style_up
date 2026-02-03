<?php
require_once __DIR__ . '/config/database.php';

echo "=== Customer Profile Checker ===\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Get all users
    $usersSql = "SELECT user_id, username, email, role FROM users WHERE role = 'CUSTOMER'";
    $usersStmt = $db->query($usersSql);
    $users = $usersStmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Found " . count($users) . " customer users\n\n";
    
    foreach ($users as $user) {
        echo "User: {$user['username']} (ID: {$user['user_id']}, Email: {$user['email']})\n";
        
        // Check if customer profile exists
        $customerSql = "SELECT customer_id, first_name, last_name, phone FROM customer WHERE user_id = :user_id";
        $customerStmt = $db->prepare($customerSql);
        $customerStmt->bindParam(':user_id', $user['user_id']);
        $customerStmt->execute();
        $customer = $customerStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($customer) {
            echo "  ✓ Customer profile exists (ID: {$customer['customer_id']})\n";
            echo "    Name: {$customer['first_name']} {$customer['last_name']}\n";
            echo "    Phone: " . ($customer['phone'] ?: 'Not set') . "\n";
            
            // Check addresses
            $addrSql = "SELECT COUNT(*) as count FROM address WHERE user_id = :user_id";
            $addrStmt = $db->prepare($addrSql);
            $addrStmt->bindParam(':user_id', $user['user_id']);
            $addrStmt->execute();
            $addrCount = $addrStmt->fetch(PDO::FETCH_ASSOC)['count'];
            echo "    Addresses: $addrCount\n";
        } else {
            echo "  ✗ NO customer profile found\n";
            echo "    Creating customer profile...\n";
            
            // Create customer profile
            $createSql = "INSERT INTO customer (user_id, first_name, last_name, email, phone) 
                         VALUES (:user_id, :first_name, :last_name, :email, :phone)";
            $createStmt = $db->prepare($createSql);
            $createStmt->bindParam(':user_id', $user['user_id']);
            $createStmt->bindValue(':first_name', $user['username']);
            $createStmt->bindValue(':last_name', '');
            $createStmt->bindParam(':email', $user['email']);
            $createStmt->bindValue(':phone', '');
            
            if ($createStmt->execute()) {
                $newCustomerId = $db->lastInsertId();
                echo "    ✓ Customer profile created (ID: $newCustomerId)\n";
            } else {
                echo "    ✗ Failed to create customer profile\n";
            }
        }
        
        echo "\n";
    }
    
    echo "=== Check Complete ===\n";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
