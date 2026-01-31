<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if trash table exists
    $stmt = $db->query("SHOW TABLES LIKE 'trash'");
    $trashExists = $stmt->fetch();
    
    echo "Trash table exists: " . ($trashExists ? "YES" : "NO") . "\n\n";
    
    if ($trashExists) {
        // Show trash table structure
        $stmt = $db->query("DESCRIBE trash");
        echo "Trash table structure:\n";
        while ($row = $stmt->fetch()) {
            echo "  - {$row['Field']} ({$row['Type']})\n";
        }
        echo "\n";
        
        // Check for foreign keys
        $stmt = $db->query("
            SELECT 
                CONSTRAINT_NAME,
                TABLE_NAME,
                COLUMN_NAME,
                REFERENCED_TABLE_NAME,
                REFERENCED_COLUMN_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = 'style_up_db'
            AND TABLE_NAME = 'trash'
            AND REFERENCED_TABLE_NAME IS NOT NULL
        ");
        
        echo "Foreign keys on trash table:\n";
        while ($row = $stmt->fetch()) {
            echo "  - {$row['CONSTRAINT_NAME']}: {$row['COLUMN_NAME']} -> {$row['REFERENCED_TABLE_NAME']}.{$row['REFERENCED_COLUMN_NAME']}\n";
        }
    }
    
    // Check user table
    $stmt = $db->query("SHOW TABLES LIKE 'user'");
    $userExists = $stmt->fetch();
    echo "\nUser table exists: " . ($userExists ? "YES" : "NO") . "\n";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
