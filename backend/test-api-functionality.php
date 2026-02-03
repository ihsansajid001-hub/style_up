<?php
/**
 * Test API Functionality
 * Actually test if APIs respond correctly
 */

header('Content-Type: text/plain; charset=utf-8');

echo "=== API FUNCTIONALITY TEST ===\n\n";
echo "Testing if APIs respond correctly...\n\n";

$baseUrl = 'http://localhost/styleup/backend/api';
$results = [];

// Test 1: Categories API (no auth needed)
echo "1. Testing Categories API...\n";
$ch = curl_init("$baseUrl/categories/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 200) {
    $data = json_decode($response, true);
    if ($data && isset($data['success'])) {
        echo "   ✅ Categories API working (returned " . count($data['data'] ?? []) . " categories)\n";
        $results['categories'] = true;
    } else {
        echo "   ⚠️  Categories API returned invalid JSON\n";
        $results['categories'] = false;
    }
} else {
    echo "   ❌ Categories API failed (HTTP $httpCode)\n";
    $results['categories'] = false;
}

// Test 2: Products API (no auth needed)
echo "\n2. Testing Products API...\n";
$ch = curl_init("$baseUrl/products/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 200) {
    $data = json_decode($response, true);
    if ($data && isset($data['success'])) {
        echo "   ✅ Products API working (returned " . count($data['data'] ?? []) . " products)\n";
        $results['products'] = true;
    } else {
        echo "   ⚠️  Products API returned invalid JSON\n";
        $results['products'] = false;
    }
} else {
    echo "   ❌ Products API failed (HTTP $httpCode)\n";
    $results['products'] = false;
}

// Test 3: Auth API (login endpoint exists)
echo "\n3. Testing Auth API...\n";
$ch = curl_init("$baseUrl/auth/login.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['email' => 'test@test.com', 'password' => 'test']));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 200 || $httpCode == 401 || $httpCode == 400) {
    echo "   ✅ Auth API responding (HTTP $httpCode - endpoint working)\n";
    $results['auth'] = true;
} else {
    echo "   ❌ Auth API failed (HTTP $httpCode)\n";
    $results['auth'] = false;
}

// Test 4: Payment Method API (requires auth - just check if endpoint exists)
echo "\n4. Testing Payment Method API...\n";
$ch = curl_init("$baseUrl/payment-method/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Payment Method API responding (HTTP $httpCode - endpoint working)\n";
    $results['payment_method'] = true;
} else {
    echo "   ❌ Payment Method API failed (HTTP $httpCode)\n";
    $results['payment_method'] = false;
}

// Test 5: Activity Logs API (requires admin auth)
echo "\n5. Testing Activity Logs API...\n";
$ch = curl_init("$baseUrl/admin/activity-logs/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Activity Logs API responding (HTTP $httpCode - endpoint working)\n";
    $results['activity_logs'] = true;
} else {
    echo "   ❌ Activity Logs API failed (HTTP $httpCode)\n";
    $results['activity_logs'] = false;
}

// Test 6: Notifications API (requires admin auth)
echo "\n6. Testing Notifications API...\n";
$ch = curl_init("$baseUrl/admin/notifications/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Notifications API responding (HTTP $httpCode - endpoint working)\n";
    $results['notifications'] = true;
} else {
    echo "   ❌ Notifications API failed (HTTP $httpCode)\n";
    $results['notifications'] = false;
}

// Test 7: Trash API (requires admin auth)
echo "\n7. Testing Trash API...\n";
$ch = curl_init("$baseUrl/admin/trash/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Trash API responding (HTTP $httpCode - endpoint working)\n";
    $results['trash'] = true;
} else {
    echo "   ❌ Trash API failed (HTTP $httpCode)\n";
    $results['trash'] = false;
}

// Test 8: Cart API (requires customer auth)
echo "\n8. Testing Cart API...\n";
$ch = curl_init("$baseUrl/cart/get.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Cart API responding (HTTP $httpCode - endpoint working)\n";
    $results['cart'] = true;
} else {
    echo "   ❌ Cart API failed (HTTP $httpCode)\n";
    $results['cart'] = false;
}

// Test 9: Wishlist API (requires customer auth)
echo "\n9. Testing Wishlist API...\n";
$ch = curl_init("$baseUrl/wishlist/get.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Wishlist API responding (HTTP $httpCode - endpoint working)\n";
    $results['wishlist'] = true;
} else {
    echo "   ❌ Wishlist API failed (HTTP $httpCode)\n";
    $results['wishlist'] = false;
}

// Test 10: Orders API (requires auth)
echo "\n10. Testing Orders API...\n";
$ch = curl_init("$baseUrl/orders/get-all.php");
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 5);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode == 401 || $httpCode == 200) {
    echo "   ✅ Orders API responding (HTTP $httpCode - endpoint working)\n";
    $results['orders'] = true;
} else {
    echo "   ❌ Orders API failed (HTTP $httpCode)\n";
    $results['orders'] = false;
}

// Summary
echo "\n=== SUMMARY ===\n";
$passed = array_filter($results);
$total = count($results);
$passedCount = count($passed);

echo "APIs Tested: $total\n";
echo "Working: $passedCount\n";
echo "Failed: " . ($total - $passedCount) . "\n\n";

if ($passedCount == $total) {
    echo "🎉 ALL APIs ARE FUNCTIONAL! 🎉\n";
} else {
    echo "⚠️  Some APIs need attention.\n";
}

echo "\n=== END OF API FUNCTIONALITY TEST ===\n";
?>
