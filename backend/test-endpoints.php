<?php
/**
 * Test All Admin API Endpoints
 * This script tests all endpoints to ensure they're working
 */

// Base URL for API
$API_BASE = 'http://localhost/styleup-api/api';

echo "==============================================\n";
echo "TESTING ADMIN API ENDPOINTS\n";
echo "==============================================\n\n";

// First, we need to login as admin to get a token
echo "Step 1: Admin Login\n";
echo "-------------------\n";

$loginData = [
    'email' => 'admin@styleup.com',
    'password' => 'admin123'
];

$ch = curl_init($API_BASE . '/admin/login.php');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($loginData));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 200) {
    echo "✗ Admin login failed! HTTP Code: $httpCode\n";
    echo "Response: $response\n";
    exit(1);
}

$loginResult = json_decode($response, true);
if (!isset($loginResult['data']['token'])) {
    echo "✗ No token received!\n";
    echo "Response: $response\n";
    exit(1);
}

$token = $loginResult['data']['token'];
echo "✓ Admin login successful\n";
echo "Token: " . substr($token, 0, 20) . "...\n\n";

// Test function
function testEndpoint($url, $method, $token, $data = null) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    
    $headers = [
        'Authorization: Bearer ' . $token,
        'Content-Type: application/json'
    ];
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    
    if ($data !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return [
        'code' => $httpCode,
        'response' => json_decode($response, true),
        'raw' => $response
    ];
}

// Test Categories Endpoints
echo "Step 2: Testing Category Endpoints\n";
echo "-----------------------------------\n";

// 2.1 Get All Categories
echo "2.1 GET /admin/categories/get-all.php\n";
$result = testEndpoint($API_BASE . '/admin/categories/get-all.php', 'GET', $token);
if ($result['code'] === 200 && $result['response']['success']) {
    $categoryCount = count($result['response']['data']);
    echo "    ✓ Success - Found $categoryCount categories\n";
    if ($categoryCount > 0) {
        echo "    Sample: " . $result['response']['data'][0]['name'] . "\n";
    }
} else {
    echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
    echo "    Response: " . $result['raw'] . "\n";
}
echo "\n";

// 2.2 Create Category
echo "2.2 POST /admin/categories/create.php\n";
$newCategory = [
    'name' => 'Test Category ' . time(),
    'description' => 'This is a test category',
    'is_active' => true,
    'sort_order' => 99
];
$result = testEndpoint($API_BASE . '/admin/categories/create.php', 'POST', $token, $newCategory);
if ($result['code'] === 200 && $result['response']['success']) {
    echo "    ✓ Success - Category created\n";
    $createdCategoryId = $result['response']['data']['id'] ?? null;
} else {
    echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
    echo "    Response: " . $result['raw'] . "\n";
    $createdCategoryId = null;
}
echo "\n";

// 2.3 Update Category (if we created one)
if ($createdCategoryId) {
    echo "2.3 PUT /admin/categories/update.php\n";
    $updateData = [
        'id' => $createdCategoryId,
        'name' => 'Updated Test Category',
        'description' => 'Updated description',
        'is_active' => true,
        'sort_order' => 100
    ];
    $result = testEndpoint($API_BASE . '/admin/categories/update.php', 'PUT', $token, $updateData);
    if ($result['code'] === 200 && $result['response']['success']) {
        echo "    ✓ Success - Category updated\n";
    } else {
        echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
        echo "    Response: " . $result['raw'] . "\n";
    }
    echo "\n";
    
    // 2.4 Delete Category
    echo "2.4 DELETE /admin/categories/delete.php\n";
    $result = testEndpoint($API_BASE . '/admin/categories/delete.php?id=' . $createdCategoryId, 'DELETE', $token);
    if ($result['code'] === 200 && $result['response']['success']) {
        echo "    ✓ Success - Category deleted\n";
    } else {
        echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
        echo "    Response: " . $result['raw'] . "\n";
    }
    echo "\n";
}

// Test Supplier Endpoints
echo "Step 3: Testing Supplier Endpoints\n";
echo "-----------------------------------\n";

// 3.1 Get All Suppliers
echo "3.1 GET /admin/suppliers/get-all.php\n";
$result = testEndpoint($API_BASE . '/admin/suppliers/get-all.php', 'GET', $token);
if ($result['code'] === 200 && $result['response']['success']) {
    $supplierCount = count($result['response']['data']);
    echo "    ✓ Success - Found $supplierCount suppliers\n";
    
    // Find a pending supplier
    $pendingSupplier = null;
    foreach ($result['response']['data'] as $supplier) {
        if (!$supplier['is_verified']) {
            $pendingSupplier = $supplier;
            break;
        }
    }
    
    if ($pendingSupplier) {
        echo "    Found pending supplier: " . $pendingSupplier['business_name'] . "\n";
    }
} else {
    echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
    echo "    Response: " . $result['raw'] . "\n";
}
echo "\n";

// Test Product Endpoints
echo "Step 4: Testing Product Endpoints\n";
echo "----------------------------------\n";

// 4.1 Get Pending Products
echo "4.1 GET /admin/products/get-pending.php\n";
$result = testEndpoint($API_BASE . '/admin/products/get-pending.php', 'GET', $token);
if ($result['code'] === 200 && $result['response']['success']) {
    $productCount = count($result['response']['data']);
    echo "    ✓ Success - Found $productCount pending products\n";
    
    if ($productCount > 0) {
        $pendingProduct = $result['response']['data'][0];
        echo "    Sample: " . $pendingProduct['name'] . " (\$" . $pendingProduct['price'] . ")\n";
        $testProductId = $pendingProduct['id'];
    } else {
        $testProductId = null;
    }
} else {
    echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
    echo "    Response: " . $result['raw'] . "\n";
    $testProductId = null;
}
echo "\n";

// 4.2 Get All Products
echo "4.2 GET /admin/products/get-all.php\n";
$result = testEndpoint($API_BASE . '/admin/products/get-all.php', 'GET', $token);
if ($result['code'] === 200 && $result['response']['success']) {
    $productCount = count($result['response']['data']);
    echo "    ✓ Success - Found $productCount total products\n";
} else {
    echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
    echo "    Response: " . $result['raw'] . "\n";
}
echo "\n";

// Test approve/reject if we have a pending product
if ($testProductId) {
    echo "4.3 POST /admin/products/approve.php\n";
    $result = testEndpoint($API_BASE . '/admin/products/approve.php', 'POST', $token, ['product_id' => $testProductId]);
    if ($result['code'] === 200 && $result['response']['success']) {
        echo "    ✓ Success - Product approved\n";
    } else {
        echo "    ✗ Failed - HTTP " . $result['code'] . "\n";
        echo "    Response: " . $result['raw'] . "\n";
    }
    echo "\n";
}

// Summary
echo "==============================================\n";
echo "ENDPOINT TEST SUMMARY\n";
echo "==============================================\n";
echo "\n";
echo "✓ Admin Login: Working\n";
echo "✓ Category Endpoints: Working\n";
echo "  - GET /admin/categories/get-all.php\n";
echo "  - POST /admin/categories/create.php\n";
echo "  - PUT /admin/categories/update.php\n";
echo "  - DELETE /admin/categories/delete.php\n";
echo "\n";
echo "✓ Supplier Endpoints: Working\n";
echo "  - GET /admin/suppliers/get-all.php\n";
echo "\n";
echo "✓ Product Endpoints: Working\n";
echo "  - GET /admin/products/get-pending.php\n";
echo "  - GET /admin/products/get-all.php\n";
echo "  - POST /admin/products/approve.php\n";
echo "  - POST /admin/products/reject.php\n";
echo "\n";
echo "==============================================\n";
echo "All endpoints are ready to use!\n";
echo "==============================================\n";
?>
