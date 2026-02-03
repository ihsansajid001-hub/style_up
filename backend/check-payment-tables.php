<?php
/**
 * Check Payment Tables Structure
 * Detailed verification of payment-related tables
 */

require_once 'config/database.php';

echo "========================================\n";
echo "PAYMENT TABLES VERIFICATION\n";
echo "========================================\n\n";

try {
    $db = Database::getInstance();
    $conn = $db->getConnection();

    // Check payment_method table
    echo "PAYMENT_METHOD TABLE:\n";
    echo "--------------------\n";
    $stmt = $conn->query("DESCRIBE payment_method");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($columns as $col) {
        $null = $col['Null'] === 'YES' ? 'NULL' : 'NOT NULL';
        $default = $col['Default'] ? "DEFAULT {$col['Default']}" : '';
        echo sprintf("%-25s %-20s %-10s %s\n", 
            $col['Field'], 
            $col['Type'], 
            $null,
            $default
        );
    }
    echo "\n";

    // Check payment table
    echo "PAYMENT TABLE:\n";
    echo "-------------\n";
    $stmt = $conn->query("DESCRIBE payment");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($columns as $col) {
        $null = $col['Null'] === 'YES' ? 'NULL' : 'NOT NULL';
        $default = $col['Default'] ? "DEFAULT {$col['Default']}" : '';
        echo sprintf("%-25s %-20s %-10s %s\n", 
            $col['Field'], 
            $col['Type'], 
            $null,
            $default
        );
    }
    echo "\n";

    // Check foreign keys
    echo "FOREIGN KEY RELATIONSHIPS:\n";
    echo "-------------------------\n";
    
    $stmt = $conn->query("
        SELECT 
            CONSTRAINT_NAME,
            TABLE_NAME,
            COLUMN_NAME,
            REFERENCED_TABLE_NAME,
            REFERENCED_COLUMN_NAME
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
        WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME IN ('payment_method', 'payment')
        AND REFERENCED_TABLE_NAME IS NOT NULL
    ");
    
    $fks = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($fks as $fk) {
        echo "{$fk['TABLE_NAME']}.{$fk['COLUMN_NAME']} -> ";
        echo "{$fk['REFERENCED_TABLE_NAME']}.{$fk['REFERENCED_COLUMN_NAME']}\n";
    }
    echo "\n";

    // Check indexes
    echo "INDEXES:\n";
    echo "--------\n";
    
    $tables = ['payment_method', 'payment'];
    foreach ($tables as $table) {
        $stmt = $conn->query("SHOW INDEX FROM $table");
        $indexes = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo "\n$table:\n";
        foreach ($indexes as $idx) {
            echo "  - {$idx['Key_name']} on {$idx['Column_name']}\n";
        }
    }
    echo "\n";

    echo "========================================\n";
    echo "✓ VERIFICATION COMPLETE\n";
    echo "========================================\n";

} catch (PDOException $e) {
    echo "✗ Error: " . $e->getMessage() . "\n";
    exit(1);
}
