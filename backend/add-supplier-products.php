<?php
/**
 * Add Sample Products for Suppliers
 * This script adds realistic products that suppliers can edit, update, and delete
 */

require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h1>Adding Sample Products for Suppliers</h1>";
    echo "<hr>";
    
    // Get or create supplier
    $supplierSql = "SELECT s.supplier_id, u.email 
                    FROM supplier s 
                    JOIN user u ON s.user_id = u.user_id 
                    WHERE u.email = 'supplier@styleup.com' 
                    LIMIT 1";
    $stmt = $db->query($supplierSql);
    $supplier = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$supplier) {
        echo "<p style='color: red;'>Error: Supplier not found. Please create supplier account first.</p>";
        exit;
    }
    
    $supplier_id = $supplier['supplier_id'];
    echo "<p>✓ Found supplier: {$supplier['email']} (ID: {$supplier_id})</p>";
    
    // Get categories
    $categories = [];
    $catNames = ['Fashion', 'Home Decor', 'Art', 'Accessories', 'Furniture'];
    
    foreach ($catNames as $catName) {
        $stmt = $db->prepare("SELECT category_id FROM category WHERE category_name = :name LIMIT 1");
        $stmt->execute(['name' => $catName]);
        $cat = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($cat) {
            $categories[$catName] = $cat['category_id'];
            echo "<p>✓ Found category: {$catName} (ID: {$cat['category_id']})</p>";
        } else {
            // Create category if not exists
            $stmt = $db->prepare("INSERT INTO category (category_name, description, created_at) VALUES (:name, :desc, NOW())");
            $stmt->execute([
                'name' => $catName,
                'desc' => $catName . ' products'
            ]);
            $categories[$catName] = $db->lastInsertId();
            echo "<p>✓ Created category: {$catName} (ID: {$categories[$catName]})</p>";
        }
    }
    
    echo "<hr>";
    echo "<h2>Adding Products...</h2>";
    
    // Products data
    $products = [
        // Fashion Products (APPROVED)
        [
            'category' => 'Fashion',
            'name' => 'Vintage Denim Jacket',
            'description' => 'Classic denim jacket with vintage wash. Perfect for casual outings. Made from high-quality cotton denim.',
            'price' => 89.99,
            'stock' => 25,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500'
        ],
        [
            'category' => 'Fashion',
            'name' => 'Silk Evening Dress',
            'description' => 'Elegant silk evening dress in midnight blue. Perfect for formal occasions. Sizes S-XL available.',
            'price' => 199.99,
            'stock' => 15,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500'
        ],
        [
            'category' => 'Fashion',
            'name' => 'Leather Ankle Boots',
            'description' => 'Genuine leather ankle boots with comfortable heel. Available in black and brown.',
            'price' => 129.99,
            'stock' => 30,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=500'
        ],
        [
            'category' => 'Fashion',
            'name' => 'Cashmere Sweater',
            'description' => 'Luxurious cashmere sweater in multiple colors. Soft and warm for winter.',
            'price' => 149.99,
            'stock' => 20,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500'
        ],
        [
            'category' => 'Fashion',
            'name' => 'Linen Summer Shirt',
            'description' => 'Breathable linen shirt perfect for summer. Available in white, beige, and light blue.',
            'price' => 59.99,
            'stock' => 40,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500'
        ],
        
        // Accessories (APPROVED)
        [
            'category' => 'Accessories',
            'name' => 'Designer Leather Handbag',
            'description' => 'Premium leather handbag with gold hardware. Multiple compartments for organization.',
            'price' => 249.99,
            'stock' => 12,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500'
        ],
        [
            'category' => 'Accessories',
            'name' => 'Silk Scarf Collection',
            'description' => 'Hand-printed silk scarves in various patterns. Each piece is unique.',
            'price' => 79.99,
            'stock' => 35,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500'
        ],
        [
            'category' => 'Accessories',
            'name' => 'Sterling Silver Necklace',
            'description' => 'Elegant sterling silver necklace with pendant. Hypoallergenic and tarnish-resistant.',
            'price' => 119.99,
            'stock' => 18,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500'
        ],
        [
            'category' => 'Accessories',
            'name' => 'Leather Belt Set',
            'description' => 'Set of 2 genuine leather belts - black and brown. Adjustable sizing.',
            'price' => 69.99,
            'stock' => 28,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1624222247344-550fb60583bb?w=500'
        ],
        [
            'category' => 'Accessories',
            'name' => 'Sunglasses Collection',
            'description' => 'UV protection sunglasses in trendy styles. Polarized lenses included.',
            'price' => 89.99,
            'stock' => 45,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500'
        ],
        
        // Home Decor (APPROVED)
        [
            'category' => 'Home Decor',
            'name' => 'Ceramic Vase Set',
            'description' => 'Set of 3 handcrafted ceramic vases in modern design. Perfect for flowers or as standalone decor.',
            'price' => 79.99,
            'stock' => 22,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=500'
        ],
        [
            'category' => 'Home Decor',
            'name' => 'Decorative Wall Mirror',
            'description' => 'Large decorative mirror with ornate gold frame. Adds elegance to any room.',
            'price' => 159.99,
            'stock' => 10,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=500'
        ],
        [
            'category' => 'Home Decor',
            'name' => 'Scented Candle Collection',
            'description' => 'Set of 5 luxury scented candles. Long-lasting with natural fragrances.',
            'price' => 49.99,
            'stock' => 50,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1602874801006-e24aa9f9e22e?w=500'
        ],
        [
            'category' => 'Home Decor',
            'name' => 'Throw Pillow Set',
            'description' => 'Set of 4 decorative throw pillows with removable covers. Various colors available.',
            'price' => 69.99,
            'stock' => 35,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500'
        ],
        [
            'category' => 'Home Decor',
            'name' => 'Table Lamp Modern',
            'description' => 'Contemporary table lamp with adjustable brightness. Energy-efficient LED bulb included.',
            'price' => 89.99,
            'stock' => 20,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500'
        ],
        
        // Art (APPROVED)
        [
            'category' => 'Art',
            'name' => 'Abstract Canvas Painting',
            'description' => 'Original abstract painting on canvas. Signed by artist. Ready to hang.',
            'price' => 299.99,
            'stock' => 5,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=500'
        ],
        [
            'category' => 'Art',
            'name' => 'Landscape Photography Print',
            'description' => 'High-quality landscape photography print. Museum-grade paper and framing.',
            'price' => 149.99,
            'stock' => 15,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500'
        ],
        [
            'category' => 'Art',
            'name' => 'Watercolor Art Set',
            'description' => 'Set of 3 watercolor paintings. Nature-inspired themes. Framed and ready to display.',
            'price' => 199.99,
            'stock' => 8,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500'
        ],
        [
            'category' => 'Art',
            'name' => 'Sculpture Bronze Finish',
            'description' => 'Modern sculpture with bronze finish. Perfect centerpiece for home or office.',
            'price' => 349.99,
            'stock' => 6,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1578926288207-a90a5366759d?w=500'
        ],
        [
            'category' => 'Art',
            'name' => 'Wall Art Gallery Set',
            'description' => 'Set of 6 coordinated wall art pieces. Create your own gallery wall.',
            'price' => 179.99,
            'stock' => 12,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1582561833985-d8e8e6c8f8e0?w=500'
        ],
        
        // Furniture (APPROVED)
        [
            'category' => 'Furniture',
            'name' => 'Velvet Accent Chair',
            'description' => 'Luxurious velvet accent chair in emerald green. Comfortable and stylish.',
            'price' => 399.99,
            'stock' => 8,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500'
        ],
        [
            'category' => 'Furniture',
            'name' => 'Coffee Table Wood',
            'description' => 'Solid wood coffee table with storage shelf. Modern minimalist design.',
            'price' => 299.99,
            'stock' => 10,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=500'
        ],
        [
            'category' => 'Furniture',
            'name' => 'Bookshelf Ladder Style',
            'description' => '5-tier ladder bookshelf in walnut finish. Space-saving design.',
            'price' => 179.99,
            'stock' => 15,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=500'
        ],
        [
            'category' => 'Furniture',
            'name' => 'Ottoman Storage',
            'description' => 'Storage ottoman with tufted top. Available in gray and beige.',
            'price' => 129.99,
            'stock' => 20,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500'
        ],
        [
            'category' => 'Furniture',
            'name' => 'Side Table Set',
            'description' => 'Set of 2 nesting side tables. Metal frame with wood top.',
            'price' => 149.99,
            'stock' => 18,
            'status' => 'APPROVED',
            'image' => 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=500'
        ],
        
        // PENDING Products
        [
            'category' => 'Fashion',
            'name' => 'Designer Wool Coat',
            'description' => 'Premium wool coat with tailored fit. Perfect for winter season.',
            'price' => 349.99,
            'stock' => 10,
            'status' => 'PENDING',
            'image' => 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500'
        ],
        [
            'category' => 'Accessories',
            'name' => 'Gold Watch Collection',
            'description' => 'Luxury gold-plated watch with automatic movement. Water-resistant.',
            'price' => 499.99,
            'stock' => 5,
            'status' => 'PENDING',
            'image' => 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500'
        ],
        [
            'category' => 'Home Decor',
            'name' => 'Crystal Chandelier',
            'description' => 'Elegant crystal chandelier with LED lights. Modern design.',
            'price' => 599.99,
            'stock' => 3,
            'status' => 'PENDING',
            'image' => 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=500'
        ],
        [
            'category' => 'Art',
            'name' => 'Oil Painting Portrait',
            'description' => 'Custom oil painting portrait. Hand-painted by professional artist.',
            'price' => 799.99,
            'stock' => 2,
            'status' => 'PENDING',
            'image' => 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500'
        ],
        [
            'category' => 'Furniture',
            'name' => 'Leather Sofa Set',
            'description' => '3-seater leather sofa in genuine leather. Comfortable and durable.',
            'price' => 1299.99,
            'stock' => 4,
            'status' => 'PENDING',
            'image' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500'
        ],
        
        // REJECTED Products
        [
            'category' => 'Fashion',
            'name' => 'Basic T-Shirt',
            'description' => 'Simple cotton t-shirt. Basic design.',
            'price' => 19.99,
            'stock' => 100,
            'status' => 'REJECTED',
            'image' => 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'
        ],
        [
            'category' => 'Accessories',
            'name' => 'Plastic Jewelry',
            'description' => 'Costume jewelry made from plastic.',
            'price' => 9.99,
            'stock' => 50,
            'status' => 'REJECTED',
            'image' => 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500'
        ],
    ];
    
    $added = 0;
    $approved = 0;
    $pending = 0;
    $rejected = 0;
    
    foreach ($products as $product) {
        $category_id = $categories[$product['category']];
        $product_status = $product['status'] === 'APPROVED' ? 'ACTIVE' : 'INACTIVE';
        
        // Insert product
        $sql = "INSERT INTO products (supplier_id, category_id, product_name, description, price, stock_quantity, approval_status, status, created_at) 
                VALUES (:supplier_id, :category_id, :name, :description, :price, :stock, :approval_status, :status, NOW())";
        
        $stmt = $db->prepare($sql);
        $stmt->execute([
            'supplier_id' => $supplier_id,
            'category_id' => $category_id,
            'name' => $product['name'],
            'description' => $product['description'],
            'price' => $product['price'],
            'stock' => $product['stock'],
            'approval_status' => $product['status'],
            'status' => $product_status
        ]);
        
        $product_id = $db->lastInsertId();
        
        // Insert product image
        $imgSql = "INSERT INTO product_images (product_id, image_url, is_primary, created_at) VALUES (:product_id, :image_url, 1, NOW())";
        $imgStmt = $db->prepare($imgSql);
        $imgStmt->execute([
            'product_id' => $product_id,
            'image_url' => $product['image']
        ]);
        
        $added++;
        if ($product['status'] === 'APPROVED') $approved++;
        if ($product['status'] === 'PENDING') $pending++;
        if ($product['status'] === 'REJECTED') $rejected++;
        
        echo "<p>✓ Added: {$product['name']} ({$product['status']})</p>";
    }
    
    echo "<hr>";
    echo "<h2>✅ Success!</h2>";
    echo "<p><strong>Total Products Added: {$added}</strong></p>";
    echo "<ul>";
    echo "<li>✅ Approved: {$approved} (can edit/delete)</li>";
    echo "<li>⏳ Pending: {$pending} (waiting for admin approval)</li>";
    echo "<li>❌ Rejected: {$rejected} (can resubmit)</li>";
    echo "</ul>";
    
    echo "<hr>";
    echo "<h3>Next Steps:</h3>";
    echo "<ol>";
    echo "<li>Login as supplier: <strong>supplier@styleup.com / supplier123</strong></li>";
    echo "<li>Go to <strong>Products</strong> tab</li>";
    echo "<li>See all your products</li>";
    echo "<li>Click edit/delete buttons to manage products</li>";
    echo "</ol>";
    
    echo "<hr>";
    echo "<p><a href='index.php'>← Back to Home</a></p>";
    
} catch (Exception $e) {
    echo "<p style='color: red;'>Error: " . $e->getMessage() . "</p>";
}
?>
