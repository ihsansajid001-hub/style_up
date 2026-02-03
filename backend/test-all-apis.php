<?php
/**
 * Test All API Endpoints
 * Check if all critical APIs are accessible
 */

header('Content-Type: text/plain; charset=utf-8');

echo "=== API ENDPOINT ACCESSIBILITY TEST ===\n\n";

$baseDir = __DIR__ . '/api';

// List of critical API endpoints to test
$endpoints = [
    // Payment Method APIs
    'payment-method/save.php',
    'payment-method/get-all.php',
    'payment-method/delete.php',
    'payment-method/set-default.php',
    
    // Payment APIs
    'payment/create.php',
    
    // Activity Log APIs
    'admin/activity-logs/get-all.php',
    
    // Notification APIs
    'admin/notifications/get-all.php',
    'admin/notifications/mark-as-read.php',
    
    // Trash APIs
    'admin/trash/get-all.php',
    
    // Auth APIs
    'auth/login.php',
    'auth/register.php',
    'auth/logout.php',
    
    // Product APIs
    'products/get-all.php',
    'products/get-by-id.php',
    'products/create.php',
    'products/update.php',
    'products/delete.php',
    
    // Order APIs
    'orders/create.php',
    'orders/get-all.php',
    'orders/get-by-id.php',
    'orders/update-status.php',
    
    // Cart APIs
    'cart/add.php',
    'cart/get.php',
    'cart/update.php',
    'cart/remove.php',
    
    // Wishlist APIs
    'wishlist/add.php',
    'wishlist/get.php',
    'wishlist/remove.php',
    
    // Category APIs
    'categories/get-all.php',
    'categories/create.php',
    'categories/update.php',
    'categories/delete.php',
    
    // Supplier APIs
    'supplier/products/create.php',
    'supplier/products/get-all.php',
    'supplier/products/update.php',
    'supplier/orders/get-all.php',
    
    // Admin APIs
    'admin/products/approve.php',
    'admin/products/reject.php',
    'admin/users/get-all.php',
    'admin/users/update.php',
    'admin/users/delete.php',
    'admin/suppliers/get-all.php',
    'admin/suppliers/approve.php',
    'admin/orders/get-all.php',
];

$existingCount = 0;
$missingCount = 0;
$missingFiles = [];

foreach ($endpoints as $endpoint) {
    $fullPath = $baseDir . '/' . $endpoint;
    
    if (file_exists($fullPath)) {
        echo "✅ $endpoint\n";
        $existingCount++;
    } else {
        echo "❌ $endpoint (MISSING)\n";
        $missingCount++;
        $missingFiles[] = $endpoint;
    }
}

echo "\n";
echo "=== SUMMARY ===\n";
echo "Total endpoints checked: " . count($endpoints) . "\n";
echo "Existing: $existingCount\n";
echo "Missing: $missingCount\n";

if ($missingCount > 0) {
    echo "\n";
    echo "Missing files:\n";
    foreach ($missingFiles as $file) {
        echo "  - $file\n";
    }
}

echo "\n";

if ($missingCount == 0) {
    echo "🎉 ALL API ENDPOINTS ARE PRESENT!\n";
} else {
    echo "⚠️  Some API endpoints are missing.\n";
}

echo "\n=== TEST COMPLETE ===\n";
?>
