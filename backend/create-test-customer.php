<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "Creating test customer...\n\n";
    
    // Start transaction
    $db->beginTransaction();
    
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
    
    // Create cart for customer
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
    
    echo "\n✅ Test customer created successfully!\n\n";
    echo "Login Credentials:\n";
    echo "==================\n";
    echo "Email: customer@styleup.com\n";
    echo "Password: customer123\n";
    echo "Role: Customer\n\n";
    echo "Customer Details:\n";
    echo "==================\n";
    echo "User ID: $user_id\n";
    echo "Customer ID: $customer_id\n";
    echo "Cart ID: $cart_id\n";
    echo "Address ID: $address_id\n\n";
    echo "You can now:\n";
    echo "1. Login at http://localhost:5174/login\n";
    echo "2. Browse products and add to cart\n";
    echo "3. Place orders\n";
    echo "4. Track order status\n\n";
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>
