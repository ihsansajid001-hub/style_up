<?php
/**
 * Sample data for local development only. Everything is made up and marked as demo.
 * Returns false when the shop already has users.
 */
function addDemoData($db) {
    if ($db->query("SELECT COUNT(*) FROM users")->fetchColumn() > 0) {
        return false;
    }
    
    $hash = password_hash('demo-password', PASSWORD_DEFAULT);
    $db->beginTransaction();
    
    $db->prepare("INSERT INTO admin (name, email, password) VALUES ('Demo Admin', 'admin@demo.test', ?)")->execute([$hash]);
    
    $addUser = $db->prepare("INSERT INTO users (email, password, role, status) VALUES (?, ?, ?, 'ACTIVE')");
    
    $addUser->execute(['customer@demo.test', $hash, 'CUSTOMER']);
    $userId = $db->lastInsertId();
    $db->prepare("INSERT INTO customer (full_name, email, user_id) VALUES ('Demo Customer', 'customer@demo.test', ?)")->execute([$userId]);
    $db->prepare("INSERT INTO address (address_line, city, state, postal_code, country, is_default, user_id)
                  VALUES ('Demostraat 1', 'Brussels', 'Brussels', '1000', 'Belgium', 1, ?)")->execute([$userId]);
    
    $suppliers = [];
    foreach (['fashion' => 'Demo Fashion Supplier', 'home' => 'Demo Home Supplier'] as $key => $business) {
        $email = "$key@demo.test";
        $addUser->execute([$email, $hash, 'SUPPLIER']);
        $db->prepare("INSERT INTO supplier (business_name, approval_status, approval_date, user_id) VALUES (?, 'APPROVED', NOW(), ?)")
            ->execute([$business, $db->lastInsertId()]);
        $suppliers[$key] = $db->lastInsertId();
    }
    
    $categories = $db->query("SELECT category_name, category_id FROM category")->fetchAll(PDO::FETCH_KEY_PAIR);
    $photo = 'https://images.unsplash.com/photo-';
    $products = [
        ['Leather Jacket', 'Fashion', 'fashion', 199.99, 12, '1551028719-00167b16eac5'],
        ['Leather Handbag', 'Accessories', 'fashion', 129.99, 8, '1584917865442-de89df76afd3'],
        ['Table Lamp', 'Decorations', 'home', 79.99, 20, '1507473885765-e6ed057f782c']
    ];
    
    $addProduct = $db->prepare("INSERT INTO products (product_name, description, price, stock_quantity, status, approval_status, category_id, supplier_id)
                                VALUES (?, 'Demo product. Not for sale.', ?, ?, 'ACTIVE', 'APPROVED', ?, ?)");
    $addImage = $db->prepare("INSERT INTO product_images (image_url, is_primary, display_order, product_id) VALUES (?, 1, 1, ?)");
    
    foreach ($products as [$name, $category, $supplier, $price, $stock, $image]) {
        $addProduct->execute([$name, $price, $stock, $categories[$category], $suppliers[$supplier]]);
        $addImage->execute([$photo . $image . '?w=800', $db->lastInsertId()]);
    }
    
    $db->commit();
    return true;
}
