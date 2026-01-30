<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    $db->beginTransaction();
    
    echo "========================================\n";
    echo "Creating Customers, Suppliers & Orders\n";
    echo "========================================\n\n";
    
    // First, create 3 suppliers if they don't exist
    echo "Step 1: Creating Suppliers...\n";
    
    $suppliers = [
        [
            'email' => 'supplier1@styleup.com',
            'password' => 'supplier123',
            'business_name' => 'Fashion House Co.',
            'contact' => '+1-555-0101'
        ],
        [
            'email' => 'supplier2@styleup.com',
            'password' => 'supplier123',
            'business_name' => 'Elegant Designs Ltd.',
            'contact' => '+1-555-0102'
        ],
        [
            'email' => 'supplier3@styleup.com',
            'password' => 'supplier123',
            'business_name' => 'Style Masters Inc.',
            'contact' => '+1-555-0103'
        ]
    ];
    
    $supplierIds = [];
    
    foreach ($suppliers as $index => $supplier) {
        // Check if user exists
        $checkUser = $db->prepare("SELECT user_id FROM users WHERE email = ?");
        $checkUser->execute([$supplier['email']]);
        $existingUser = $checkUser->fetch(PDO::FETCH_ASSOC);
        
        if ($existingUser) {
            $userId = $existingUser['user_id'];
            echo "  ✓ User already exists: {$supplier['email']}\n";
            
            // Get supplier_id
            $checkSupplier = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = ?");
            $checkSupplier->execute([$userId]);
            $existingSupplier = $checkSupplier->fetch(PDO::FETCH_ASSOC);
            
            if ($existingSupplier) {
                $supplierIds[] = $existingSupplier['supplier_id'];
                echo "  ✓ Supplier already exists: {$supplier['business_name']}\n";
            }
        } else {
            // Create user account
            $hashedPassword = password_hash($supplier['password'], PASSWORD_DEFAULT);
            $insertUser = $db->prepare("
                INSERT INTO users (email, password, role, status, created_at) 
                VALUES (?, ?, 'supplier', 'active', NOW())
            ");
            $insertUser->execute([$supplier['email'], $hashedPassword]);
            $userId = $db->lastInsertId();
            echo "  ✓ Created user: {$supplier['email']}\n";
            
            // Create supplier profile
            $insertSupplier = $db->prepare("
                INSERT INTO supplier (user_id, business_name, contact, approval_status, total_products, total_earnings, created_at) 
                VALUES (?, ?, ?, 'approved', 0, 0.00, NOW())
            ");
            $insertSupplier->execute([$userId, $supplier['business_name'], $supplier['contact']]);
            $supplierId = $db->lastInsertId();
            $supplierIds[] = $supplierId;
            echo "  ✓ Created supplier: {$supplier['business_name']}\n";
        }
    }
    
    echo "\n✓ Total Suppliers Ready: " . count($supplierIds) . "\n\n";
    
    // Create products for each supplier
    echo "Step 2: Creating Products for Suppliers...\n";
    
    $productIds = [];
    
    foreach ($supplierIds as $index => $supplierId) {
        $productName = "Product from Supplier " . ($index + 1);
        $productPrice = 50.00 + ($index * 25);
        
        // Check if product exists
        $checkProduct = $db->prepare("SELECT product_id FROM products WHERE name = ? AND supplier_id = ?");
        $checkProduct->execute([$productName, $supplierId]);
        $existingProduct = $checkProduct->fetch(PDO::FETCH_ASSOC);
        
        if ($existingProduct) {
            $productIds[] = $existingProduct['product_id'];
            echo "  ✓ Product already exists: {$productName}\n";
        } else {
            $insertProduct = $db->prepare("
                INSERT INTO products (supplier_id, name, description, price, stock_quantity, category_id, status, approval_status, created_at) 
                VALUES (?, ?, ?, ?, 100, 1, 'active', 'approved', NOW())
            ");
            $insertProduct->execute([
                $supplierId,
                $productName,
                "High quality product from supplier " . ($index + 1),
                $productPrice
            ]);
            $productIds[] = $db->lastInsertId();
            echo "  ✓ Created product: {$productName} - \${$productPrice}\n";
        }
    }
    
    echo "\n✓ Total Products Ready: " . count($productIds) . "\n\n";
    
    // Create 3 customers
    echo "Step 3: Creating Customers...\n";
    
    $customers = [
        [
            'email' => 'customer1@example.com',
            'password' => 'customer123',
            'first_name' => 'John',
            'last_name' => 'Doe',
            'phone' => '+1-555-1001'
        ],
        [
            'email' => 'customer2@example.com',
            'password' => 'customer123',
            'first_name' => 'Jane',
            'last_name' => 'Smith',
            'phone' => '+1-555-1002'
        ],
        [
            'email' => 'customer3@example.com',
            'password' => 'customer123',
            'first_name' => 'Mike',
            'last_name' => 'Johnson',
            'phone' => '+1-555-1003'
        ]
    ];
    
    $customerIds = [];
    
    foreach ($customers as $customer) {
        // Check if user exists
        $checkUser = $db->prepare("SELECT user_id FROM users WHERE email = ?");
        $checkUser->execute([$customer['email']]);
        $existingUser = $checkUser->fetch(PDO::FETCH_ASSOC);
        
        if ($existingUser) {
            $customerIds[] = $existingUser['user_id'];
            echo "  ✓ Customer already exists: {$customer['email']}\n";
        } else {
            // Create user account
            $hashedPassword = password_hash($customer['password'], PASSWORD_DEFAULT);
            $insertUser = $db->prepare("
                INSERT INTO users (email, password, first_name, last_name, phone, role, status, created_at) 
                VALUES (?, ?, ?, ?, ?, 'customer', 'active', NOW())
            ");
            $insertUser->execute([
                $customer['email'],
                $hashedPassword,
                $customer['first_name'],
                $customer['last_name'],
                $customer['phone']
            ]);
            $customerIds[] = $db->lastInsertId();
            echo "  ✓ Created customer: {$customer['first_name']} {$customer['last_name']} ({$customer['email']})\n";
        }
    }
    
    echo "\n✓ Total Customers Ready: " . count($customerIds) . "\n\n";
    
    // Create orders for each customer
    echo "Step 4: Creating Orders...\n";
    
    $orderStatuses = [
        ['status' => 'cancelled', 'description' => 'Cancelled Order'],
        ['status' => 'delivered', 'description' => 'Completed Order'],
        ['status' => 'pending', 'description' => 'Pending Order']
    ];
    
    foreach ($customerIds as $index => $customerId) {
        $productId = $productIds[$index];
        $supplierId = $supplierIds[$index];
        $orderStatus = $orderStatuses[$index];
        
        // Get product details
        $getProduct = $db->prepare("SELECT name, price FROM products WHERE product_id = ?");
        $getProduct->execute([$productId]);
        $product = $getProduct->fetch(PDO::FETCH_ASSOC);
        
        $quantity = 2;
        $totalAmount = $product['price'] * $quantity;
        
        // Create order
        $insertOrder = $db->prepare("
            INSERT INTO `order` (user_id, total_amount, status, payment_status, shipping_address, created_at, updated_at) 
            VALUES (?, ?, ?, 'paid', '123 Main St, City, State 12345', NOW(), NOW())
        ");
        $insertOrder->execute([$customerId, $totalAmount, $orderStatus['status']]);
        $orderId = $db->lastInsertId();
        
        // Create order item
        $insertOrderItem = $db->prepare("
            INSERT INTO order_item (order_id, product_id, supplier_id, quantity, price, subtotal) 
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $insertOrderItem->execute([
            $orderId,
            $productId,
            $supplierId,
            $quantity,
            $product['price'],
            $totalAmount
        ]);
        
        // Get customer name
        $getCustomer = $db->prepare("SELECT first_name, last_name FROM users WHERE user_id = ?");
        $getCustomer->execute([$customerId]);
        $customerData = $getCustomer->fetch(PDO::FETCH_ASSOC);
        
        echo "  ✓ Order #{$orderId} - {$orderStatus['description']}\n";
        echo "    Customer: {$customerData['first_name']} {$customerData['last_name']}\n";
        echo "    Product: {$product['name']}\n";
        echo "    Quantity: {$quantity}\n";
        echo "    Total: \${$totalAmount}\n";
        echo "    Status: {$orderStatus['status']}\n\n";
    }
    
    $db->commit();
    
    echo "========================================\n";
    echo "✓ SUCCESS! All data created!\n";
    echo "========================================\n\n";
    
    echo "CUSTOMER LOGIN CREDENTIALS:\n";
    echo "----------------------------\n";
    foreach ($customers as $customer) {
        echo "Email: {$customer['email']}\n";
        echo "Password: {$customer['password']}\n";
        echo "Name: {$customer['first_name']} {$customer['last_name']}\n\n";
    }
    
    echo "SUPPLIER LOGIN CREDENTIALS:\n";
    echo "----------------------------\n";
    foreach ($suppliers as $supplier) {
        echo "Email: {$supplier['email']}\n";
        echo "Password: {$supplier['password']}\n";
        echo "Business: {$supplier['business_name']}\n\n";
    }
    
    echo "ORDER SUMMARY:\n";
    echo "----------------------------\n";
    echo "✓ 1 Cancelled Order (Customer 1 from Supplier 1)\n";
    echo "✓ 1 Completed/Delivered Order (Customer 2 from Supplier 2)\n";
    echo "✓ 1 Pending Order (Customer 3 from Supplier 3)\n\n";
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    echo "❌ ERROR: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . "\n";
    echo "Line: " . $e->getLine() . "\n";
}
?>
