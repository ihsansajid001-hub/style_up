<?php
// Test supplier creation and login
require_once 'backend/config/database.php';
require_once 'backend/includes/Auth.class.php';

echo "========================================\n";
echo "Testing Supplier Creation & Login\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance()->getConnection();
    
    // Test 1: Create a test supplier
    echo "[1/4] Creating test supplier...\n";
    
    $email = 'testsupplier@styleup.com';
    $password = 'test123';
    $businessName = 'Test Supplier Store';
    
    // Check if already exists
    $stmt = $db->prepare("SELECT user_id FROM users WHERE email = :email");
    $stmt->execute(['email' => $email]);
    if ($stmt->fetch()) {
        echo "  ⚠️  Supplier already exists, deleting...\n";
        $db->exec("DELETE FROM users WHERE email = '$email'");
    }
    
    // Create user account
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $db->prepare("
        INSERT INTO users (email, password, role, status, created_at)
        VALUES (:email, :password, 'SUPPLIER', 'ACTIVE', NOW())
    ");
    $stmt->execute([
        'email' => $email,
        'password' => $hashedPassword
    ]);
    $userId = $db->lastInsertId();
    echo "  ✅ User account created (ID: $userId)\n";
    
    // Create supplier record
    $stmt = $db->prepare("
        INSERT INTO supplier (business_name, contact, user_id, approval_status, approval_date)
        VALUES (:business_name, :contact, :user_id, 'APPROVED', NOW())
    ");
    $stmt->execute([
        'business_name' => $businessName,
        'contact' => '555-0123',
        'user_id' => $userId
    ]);
    $supplierId = $db->lastInsertId();
    echo "  ✅ Supplier record created (ID: $supplierId)\n\n";
    
    // Test 2: Verify database records
    echo "[2/4] Verifying database records...\n";
    $stmt = $db->prepare("
        SELECT u.user_id, u.email, u.role, s.supplier_id, s.business_name
        FROM users u
        JOIN supplier s ON u.user_id = s.user_id
        WHERE u.email = :email
    ");
    $stmt->execute(['email' => $email]);
    $record = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($record) {
        echo "  ✅ User ID: " . $record['user_id'] . "\n";
        echo "  ✅ Email: " . $record['email'] . "\n";
        echo "  ✅ Role: " . $record['role'] . "\n";
        echo "  ✅ Supplier ID: " . $record['supplier_id'] . "\n";
        echo "  ✅ Business Name: " . $record['business_name'] . "\n\n";
    } else {
        throw new Exception("Records not found!");
    }
    
    // Test 3: Test login
    echo "[3/4] Testing login...\n";
    $auth = new Auth();
    $loginResult = $auth->login($email, $password);
    
    if ($loginResult['success']) {
        echo "  ✅ Login successful!\n";
        echo "  ✅ Token generated: " . substr($loginResult['token'], 0, 50) . "...\n";
        echo "  ✅ User data returned:\n";
        echo "     - User ID: " . $loginResult['user']['user_id'] . "\n";
        echo "     - Email: " . $loginResult['user']['email'] . "\n";
        echo "     - Role: " . $loginResult['user']['role'] . "\n";
        echo "     - Business Name: " . $loginResult['user']['business_name'] . "\n\n";
    } else {
        throw new Exception("Login failed: " . $loginResult['message']);
    }
    
    // Test 4: Verify token
    echo "[4/4] Verifying token...\n";
    $tokenData = $auth->verifyToken($loginResult['token']);
    if ($tokenData) {
        echo "  ✅ Token is valid\n";
        echo "  ✅ User ID from token: " . $tokenData['user_id'] . "\n\n";
    } else {
        throw new Exception("Token verification failed!");
    }
    
    echo "========================================\n";
    echo "✅ ALL TESTS PASSED!\n";
    echo "========================================\n\n";
    
    echo "Test Credentials:\n";
    echo "  Email: $email\n";
    echo "  Password: $password\n\n";
    
    echo "You can now:\n";
    echo "1. Login to the website with these credentials\n";
    echo "2. Access supplier dashboard\n";
    echo "3. Add products\n";
    echo "4. Manage orders\n\n";
    
} catch (Exception $e) {
    echo "\n❌ Error: " . $e->getMessage() . "\n";
}
?>
