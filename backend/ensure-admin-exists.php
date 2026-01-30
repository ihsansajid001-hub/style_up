<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "Checking admin account...\n\n";
    
    // Check if admin exists
    $stmt = $db->prepare("SELECT admin_id, email FROM admin WHERE email = 'admin1@styleup.com'");
    $stmt->execute();
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($admin) {
        echo "✅ Admin already exists!\n";
        echo "Email: admin1@styleup.com\n";
        echo "Admin ID: " . $admin['admin_id'] . "\n\n";
        
        // Update password to make sure it's correct
        $password = password_hash('admin123', PASSWORD_DEFAULT);
        $stmt = $db->prepare("UPDATE admin SET password = :password WHERE email = 'admin1@styleup.com'");
        $stmt->bindParam(':password', $password);
        $stmt->execute();
        
        echo "✅ Password updated to: admin123\n";
    } else {
        echo "Creating admin account...\n";
        
        // Create admin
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
        
        $admin_id = $db->lastInsertId();
        
        echo "✅ Admin created successfully!\n";
        echo "Admin ID: $admin_id\n";
    }
    
    echo "\n";
    echo "═══════════════════════════════════════\n";
    echo "ADMIN LOGIN CREDENTIALS\n";
    echo "═══════════════════════════════════════\n";
    echo "Email:    admin1@styleup.com\n";
    echo "Password: admin123\n";
    echo "URL:      http://localhost:5174/admin\n";
    echo "═══════════════════════════════════════\n\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>
