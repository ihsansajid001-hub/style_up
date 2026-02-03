<?php
header('Content-Type: application/json');
require_once 'config/database.php';

$db = Database::getInstance();
$conn = $db->getConnection();

$results = [
    'timestamp' => date('Y-m-d H:i:s'),
    'total_tables' => 0,
    'tables' => []
];

// Define all 19 tables to check
$tables = [
    'users',
    'categories',
    'products',
    'product_variants',
    'cart',
    'wishlist',
    'addresses',
    'orders',
    'order_items',
    'payments',
    'payment_methods',
    'notifications',
    'activity_logs',
    'trash',
    'pending_products',
    'supplier_products',
    'order_comments',
    'product_analytics',
    'discount_codes'
];

$results['total_tables'] = count($tables);

foreach ($tables as $table) {
    $tableInfo = [
        'name' => $table,
        'exists' => false,
        'row_count' => 0,
        'structure' => [],
        'sample_data' => [],
        'status' => 'NOT FOUND'
    ];
    
    try {
        // Check if table exists
        $stmt = $conn->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            $tableInfo['exists'] = true;
            
            // Get row count
            $countStmt = $conn->query("SELECT COUNT(*) as count FROM `$table`");
            $tableInfo['row_count'] = $countStmt->fetch(PDO::FETCH_ASSOC)['count'];
            
            // Get table structure
            $structStmt = $conn->query("DESCRIBE `$table`");
            $tableInfo['structure'] = $structStmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Get sample data (first 3 rows)
            $sampleStmt = $conn->query("SELECT * FROM `$table` LIMIT 3");
            $tableInfo['sample_data'] = $sampleStmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Determine status
            if ($tableInfo['row_count'] > 0) {
                $tableInfo['status'] = 'ACTIVE - Has Data';
            } else {
                $tableInfo['status'] = 'EMPTY - No Data';
            }
        }
    } catch (Exception $e) {
        $tableInfo['error'] = $e->getMessage();
        $tableInfo['status'] = 'ERROR';
    }
    
    $results['tables'][$table] = $tableInfo;
}

// Summary statistics
$results['summary'] = [
    'tables_found' => 0,
    'tables_with_data' => 0,
    'tables_empty' => 0,
    'tables_missing' => 0,
    'tables_error' => 0
];

foreach ($results['tables'] as $table) {
    if ($table['exists']) {
        $results['summary']['tables_found']++;
        if ($table['row_count'] > 0) {
            $results['summary']['tables_with_data']++;
        } else {
            $results['summary']['tables_empty']++;
        }
    } else {
        $results['summary']['tables_missing']++;
    }
    if (isset($table['error'])) {
        $results['summary']['tables_error']++;
    }
}

echo json_encode($results, JSON_PRETTY_PRINT);
