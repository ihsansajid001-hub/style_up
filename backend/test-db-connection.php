<?php
/**
 * Quick Database Connection Test
 */

echo "========================================\n";
echo "Testing Database Connection\n";
echo "========================================\n\n";

// Database credentials
$host = 'localhost';
$dbname = 'style_up_db';
$username = 'root';
$password = '';

echo "Configuration:\n";
echo "  Host: $host\n";
echo "  Database: $dbname\n";
echo "  User: $username\n";
echo "  Password: " . (empty($password) ? '(empty)' : '***') . "\n\n";

// Test 1: Connect to MySQL server
echo "Test 1: Connecting to MySQL server...\n";
try {
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✓ SUCCESS: Connected to MySQL server\n\n";
} catch (PDOException $e) {
    echo "✗ FAILED: " . $e->getMessage() . "\n";
    echo "\nPlease check:\n";
    echo "1. Is XAMPP MySQL running?\n";
    echo "2. Are the credentials correct?\n";
    exit(1);
}

// Test 2: Check if database exists
echo "Test 2: Checking if database '$dbname' exists...\n";
try {
    $stmt = $pdo->query("SHOW DATABASES LIKE '$dbname'");
    $exists = $stmt->fetch();
    
    if ($exists) {
        echo "✓ SUCCESS: Database '$dbname' exists\n\n";
    } else {
        echo "✗ WARNING: Database '$dbname' does NOT exist\n";
        echo "Creating database...\n";
        $pdo->exec("CREATE DATABASE `$dbname` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        echo "✓ SUCCESS: Database '$dbname' created\n\n";
    }
} catch (PDOException $e) {
    echo "✗ FAILED: " . $e->getMessage() . "\n\n";
}

// Test 3: Connect to the specific database
echo "Test 3: Connecting to database '$dbname'...\n";
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✓ SUCCESS: Connected to database '$dbname'\n\n";
} catch (PDOException $e) {
    echo "✗ FAILED: " . $e->getMessage() . "\n\n";
    exit(1);
}

// Test 4: Check existing tables
echo "Test 4: Checking existing tables...\n";
try {
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    if (empty($tables)) {
        echo "⚠ WARNING: No tables found in database\n";
        echo "You need to run the installation script to create tables\n\n";
    } else {
        echo "✓ SUCCESS: Found " . count($tables) . " tables:\n";
        foreach ($tables as $table) {
            echo "  • $table\n";
        }
        echo "\n";
    }
} catch (PDOException $e) {
    echo "✗ FAILED: " . $e->getMessage() . "\n\n";
}

// Test 5: Test using Database class
echo "Test 5: Testing Database class...\n";
require_once __DIR__ . '/config/database.php';

try {
    $database = new Database();
    $conn = $database->getConnection();
    echo "✓ SUCCESS: Database class working correctly\n\n";
} catch (Exception $e) {
    echo "✗ FAILED: " . $e->getMessage() . "\n\n";
}

echo "========================================\n";
echo "Connection Test Complete!\n";
echo "========================================\n";
?>
