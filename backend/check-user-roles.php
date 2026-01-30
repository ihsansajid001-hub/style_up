<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "=== Checking User Roles ===\n\n";
    
    // Check all users
    $stmt = $db->query("SELECT user_id, email, role, status FROM users ORDER BY role, user_id");
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Total Users: " . count($users) . "\n\n";
    
    $customerCount = 0;
    $supplierCount = 0;
    
    foreach ($users as $user) {
        echo "User ID: {$user['user_id']}\n";
        echo "Email: {$user['email']}\n";
        echo "Role: {$user['role']}\n";
        echo "Status: {$user['status']}\n";
        
        if ($user['role'] === 'CUSTOMER') {
            $customerCount++;
            // Check if has customer record
            $stmt = $db->prepare("SELECT customer_id, full_name FROM customer WHERE user_id = ?");
            $stmt->execute([$user['user_id']]);
            $customer = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($customer) {
                echo "Customer ID: {$customer['customer_id']}\n";
                echo "Name: {$customer['full_name']}\n";
            } else {
                echo "⚠️ No customer record found!\n";
            }
        } elseif ($user['role'] === 'SUPPLIER') {
            $supplierCount++;
            // Check if has supplier record
            $stmt = $db->prepare("SELECT supplier_id, business_name FROM supplier WHERE user_id = ?");
            $stmt->execute([$user['user_id']]);
            $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($supplier) {
                echo "Supplier ID: {$supplier['supplier_id']}\n";
                echo "Business Name: {$supplier['business_name']}\n";
            } else {
                echo "⚠️ No supplier record found!\n";
            }
        }
        
        echo "---\n\n";
    }
    
    echo "\n=== Summary ===\n";
    echo "Customers: $customerCount\n";
    echo "Suppliers: $supplierCount\n";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
