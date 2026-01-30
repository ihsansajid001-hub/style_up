<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/Auth.class.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    echo "=== ADMIN LOGIN TEST ===\n\n";
    
    // First, check if admin exists
    $stmt = $db->prepare("SELECT admin_id, email, name, password FROM admin WHERE email = 'admin1@styleup.com'");
    $stmt->execute();
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$admin) {
        echo "❌ Admin account does not exist!\n";
        echo "Creating admin account...\n\n";
        
        $email = 'admin1@styleup.com';
        $password = password_hash('admin123', PASSWORD_DEFAULT);
        $name = 'Admin User';
        
        $sql = "INSERT INTO admin (name, email, password, created_at) 
                VALUES (:name, :email, :password, NOW())";
        
        $stmt = $db->prepare($sql);
        $stmt->bindParam(':name', $name);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $password);
        $stmt->execute();
        
        echo "✅ Admin created!\n\n";
        
        // Fetch again
        $stmt = $db->prepare("SELECT admin_id, email, name, password FROM admin WHERE email = 'admin1@styleup.com'");
        $stmt->execute();
        $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    echo "Admin found:\n";
    echo "- ID: " . $admin['admin_id'] . "\n";
    echo "- Email: " . $admin['email'] . "\n";
    echo "- Name: " . $admin['name'] . "\n\n";
    
    // Test password verification
    $testPassword = 'admin123';
    $passwordMatch = password_verify($testPassword, $admin['password']);
    
    echo "Password verification test:\n";
    echo "- Test password: $testPassword\n";
    echo "- Match: " . ($passwordMatch ? "✅ YES" : "❌ NO") . "\n\n";
    
    // Test Auth class login
    echo "Testing Auth::adminLogin()...\n";
    $auth = new Auth();
    $result = $auth->adminLogin('admin1@styleup.com', 'admin123');
    
    echo "Result:\n";
    echo json_encode($result, JSON_PRETTY_PRINT) . "\n\n";
    
    if ($result['success']) {
        echo "✅ Admin login successful!\n";
        echo "Token: " . substr($result['token'], 0, 50) . "...\n";
    } else {
        echo "❌ Admin login failed!\n";
        echo "Message: " . $result['message'] . "\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}
?>
