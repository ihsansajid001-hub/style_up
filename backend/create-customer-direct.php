<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "Creating customer account...\n\n";
    
    // Start transaction
    $db->beginTransaction();
    
    // Check if customer already exists
    $stmt = $db->prepare("SELECT user_id FROM users WHERE email = 'customer@styleup.com'");
    $stmt->execute();
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($existing) {
        echo "✅ Customer already exists!\n";
        echo "Email: customer@styleup.com\n";
        echo "Password: customer123\n";
        $db->rollBack();
        exit(0);
    }
    
    // Create user account
    $email = 'customer@styleup.com';
    $password = password_hash('customer123', PASSWORD_DEFAULT);
    
    $sql = "INSERT INTO users (email, password, role, status, created_at) 
            VALUES (:email, :password, 'CUSTOMER', 'ACTIVE', NOW())";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':password', $password);
    $stmt->execute();
    
    $user_id = $db->lastInsertId();
    echo "✅ User account created (ID: $user_id)\n";
    
    // Create customer record
    $sql = "INSERT INTO customer (full_name, email, phone, user_id) 
            VALUES ('John Customer', :email, '+1234567890', :user_id)";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    
    $customer_id = $db->lastInsertId();
    echo "✅ Customer record created (ID: $customer_id)\n";
    
    // Create cart
    $sql = "INSERT INTO cart (customer_id, created_at) VALUES (:customer_id, NOW())";
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':customer_id', $customer_id);
    $stmt->execute();
    
    $cart_id = $db->lastInsertId();
    echo "✅ Shopping cart created (ID: $cart_id)\n";
    
    // Create default address
    $sql = "INSERT INTO address (address_line, city, state, postal_code, country, is_default, user_id) 
            VALUES ('123 Main Street', 'New York', 'NY', '10001', 'USA', TRUE, :user_id)";
    
    $stmt = $db->prepare($sql);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->execute();
    
    $address_id = $db->lastInsertId();
    echo "✅ Default address created (ID: $address_id)\n";
    
    $db->commit();
    
    echo "\n✅ SUCCESS! Customer account created!\n\n";
    echo "Login Credentials:\n";
    echo "==================\n";
    echo "Email:    customer@styleup.com\n";
    echo "Password: customer123\n";
    echo "URL:      http://localhost:5174/login\n\n";
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>
