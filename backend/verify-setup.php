<?php
/**
 * Style Up Setup Verification Script
 * Checks if database and tables are properly configured
 */

header('Content-Type: application/json');

require_once __DIR__ . '/config/database.php';

$results = [
    'success' => true,
    'checks' => [],
    'errors' => [],
    'warnings' => []
];

// Check 1: Database Connection
try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
    $pdo = new PDO($dsn, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $results['checks'][] = [
        'name' => 'Database Connection',
        'status' => 'PASS',
        'message' => 'Successfully connected to database: ' . DB_NAME
    ];
} catch (PDOException $e) {
    $results['success'] = false;
    $results['checks'][] = [
        'name' => 'Database Connection',
        'status' => 'FAIL',
        'message' => 'Failed to connect: ' . $e->getMessage()
    ];
    $results['errors'][] = 'Cannot connect to database. Please check your credentials.';
    echo json_encode($results, JSON_PRETTY_PRINT);
    exit;
}

// Check 2: Required Tables
$requiredTables = [
    'users',
    'suppliers',
    'categories',
    'products',
    'orders',
    'order_items',
    'reviews',
    'wishlist',
    'activity_logs',
    'notifications'
];

try {
    $stmt = $pdo->query("SHOW TABLES");
    $existingTables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $missingTables = array_diff($requiredTables, $existingTables);
    
    if (empty($missingTables)) {
        $results['checks'][] = [
            'name' => 'Database Tables',
            'status' => 'PASS',
            'message' => 'All ' . count($requiredTables) . ' required tables exist'
        ];
    } else {
        $results['success'] = false;
        $results['checks'][] = [
            'name' => 'Database Tables',
            'status' => 'FAIL',
            'message' => 'Missing tables: ' . implode(', ', $missingTables)
        ];
        $results['errors'][] = 'Some tables are missing. Please run install-database.php';
    }
} catch (PDOException $e) {
    $results['success'] = false;
    $results['checks'][] = [
        'name' => 'Database Tables',
        'status' => 'FAIL',
        'message' => $e->getMessage()
    ];
}

// Check 3: Admin User
try {
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'");
    $adminCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    if ($adminCount > 0) {
        $results['checks'][] = [
            'name' => 'Admin User',
            'status' => 'PASS',
            'message' => "Found $adminCount admin user(s)"
        ];
    } else {
        $results['warnings'][] = 'No admin users found. You may need to create one.';
        $results['checks'][] = [
            'name' => 'Admin User',
            'status' => 'WARNING',
            'message' => 'No admin users found'
        ];
    }
} catch (PDOException $e) {
    $results['checks'][] = [
        'name' => 'Admin User',
        'status' => 'ERROR',
        'message' => $e->getMessage()
    ];
}

// Check 4: Categories
try {
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM categories");
    $categoryCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    
    if ($categoryCount > 0) {
        $results['checks'][] = [
            'name' => 'Categories',
            'status' => 'PASS',
            'message' => "Found $categoryCount categories"
        ];
    } else {
        $results['warnings'][] = 'No categories found. Consider adding some default categories.';
        $results['checks'][] = [
            'name' => 'Categories',
            'status' => 'WARNING',
            'message' => 'No categories found'
        ];
    }
} catch (PDOException $e) {
    $results['checks'][] = [
        'name' => 'Categories',
        'status' => 'ERROR',
        'message' => $e->getMessage()
    ];
}

// Check 5: File Permissions
$uploadDir = __DIR__ . '/uploads';
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
    $results['checks'][] = [
        'name' => 'Upload Directory',
        'status' => 'PASS',
        'message' => 'Created uploads directory'
    ];
} else {
    $results['checks'][] = [
        'name' => 'Upload Directory',
        'status' => 'PASS',
        'message' => 'Upload directory exists'
    ];
}

// Check 6: PHP Extensions
$requiredExtensions = ['pdo', 'pdo_mysql', 'json', 'mbstring'];
$missingExtensions = [];

foreach ($requiredExtensions as $ext) {
    if (!extension_loaded($ext)) {
        $missingExtensions[] = $ext;
    }
}

if (empty($missingExtensions)) {
    $results['checks'][] = [
        'name' => 'PHP Extensions',
        'status' => 'PASS',
        'message' => 'All required extensions are loaded'
    ];
} else {
    $results['success'] = false;
    $results['checks'][] = [
        'name' => 'PHP Extensions',
        'status' => 'FAIL',
        'message' => 'Missing extensions: ' . implode(', ', $missingExtensions)
    ];
    $results['errors'][] = 'Missing PHP extensions. Please install: ' . implode(', ', $missingExtensions);
}

// Summary
$results['summary'] = [
    'database' => DB_NAME,
    'host' => DB_HOST,
    'tables_count' => count($existingTables ?? []),
    'php_version' => PHP_VERSION,
    'timestamp' => date('Y-m-d H:i:s')
];

// Output results
echo json_encode($results, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
?>
