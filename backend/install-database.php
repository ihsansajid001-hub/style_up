<?php
/**
 * Style Up Database Installation Script
 * This script will create all tables in the style_up_db database
 */

// Load environment variables
require_once __DIR__ . '/config/database.php';

echo "========================================\n";
echo "Style Up Database Installation\n";
echo "========================================\n\n";

try {
    // Connect to MySQL server (without database selection)
    $dsn = "mysql:host=" . DB_HOST . ";charset=utf8mb4";
    $pdo = new PDO($dsn, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "✓ Connected to MySQL server\n";
    
    // Create database if it doesn't exist
    $dbName = DB_NAME;
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `$dbName` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    echo "✓ Database '$dbName' created/verified\n";
    
    // Select the database
    $pdo->exec("USE `$dbName`");
    echo "✓ Using database '$dbName'\n\n";
    
    // Read the SQL schema file
    $schemaFile = __DIR__ . '/database/complete-schema.sql';
    
    if (!file_exists($schemaFile)) {
        throw new Exception("Schema file not found: $schemaFile");
    }
    
    $sql = file_get_contents($schemaFile);
    echo "✓ Schema file loaded\n";
    
    // Split SQL into individual statements
    $statements = array_filter(
        array_map('trim', explode(';', $sql)),
        function($stmt) {
            return !empty($stmt) && 
                   !preg_match('/^--/', $stmt) && 
                   !preg_match('/^\/\*/', $stmt);
        }
    );
    
    echo "✓ Found " . count($statements) . " SQL statements\n\n";
    echo "Executing SQL statements...\n";
    echo "----------------------------------------\n";
    
    $successCount = 0;
    $errorCount = 0;
    
    foreach ($statements as $index => $statement) {
        try {
            $pdo->exec($statement);
            
            // Extract table name for better feedback
            if (preg_match('/CREATE TABLE\s+(\w+)/i', $statement, $matches)) {
                echo "✓ Created table: " . $matches[1] . "\n";
            } elseif (preg_match('/INSERT INTO\s+(\w+)/i', $statement, $matches)) {
                echo "✓ Inserted data into: " . $matches[1] . "\n";
            } elseif (preg_match('/DROP TABLE.*?(\w+)/i', $statement, $matches)) {
                echo "✓ Dropped table: " . $matches[1] . "\n";
            } else {
                echo "✓ Executed statement " . ($index + 1) . "\n";
            }
            
            $successCount++;
        } catch (PDOException $e) {
            echo "✗ Error in statement " . ($index + 1) . ": " . $e->getMessage() . "\n";
            $errorCount++;
        }
    }
    
    echo "----------------------------------------\n\n";
    echo "Installation Summary:\n";
    echo "  ✓ Successful: $successCount\n";
    echo "  ✗ Errors: $errorCount\n\n";
    
    // Verify tables were created
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "Tables in database:\n";
    foreach ($tables as $table) {
        echo "  • $table\n";
    }
    
    echo "\n========================================\n";
    echo "Database installation completed!\n";
    echo "========================================\n\n";
    
    echo "Default Admin Credentials:\n";
    echo "  Email: admin@styleup.com\n";
    echo "  Password: password\n\n";
    
    echo "Next steps:\n";
    echo "1. Update admin password after first login\n";
    echo "2. Test the API endpoints\n";
    echo "3. Start adding products and categories\n\n";
    
} catch (PDOException $e) {
    echo "\n✗ Database Error: " . $e->getMessage() . "\n";
    exit(1);
} catch (Exception $e) {
    echo "\n✗ Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>
