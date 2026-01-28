<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/config/database.php';

try {
    $database = new Database();
    $conn = $database->getConnection();
    
    // Get all tables in the database
    $stmt = $conn->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $result = [
        'success' => true,
        'message' => 'Database connection successful',
        'database' => DB_NAME,
        'host' => DB_HOST,
        'tables_count' => count($tables),
        'tables' => $tables,
        'table_details' => []
    ];
    
    // Get structure of each table
    foreach ($tables as $table) {
        $stmt = $conn->query("DESCRIBE `$table`");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Get row count
        $countStmt = $conn->query("SELECT COUNT(*) as count FROM `$table`");
        $count = $countStmt->fetch(PDO::FETCH_ASSOC)['count'];
        
        $result['table_details'][$table] = [
            'columns' => array_column($columns, 'Field'),
            'row_count' => $count,
            'structure' => $columns
        ];
    }
    
    // Check for required tables
    $requiredTables = [
        'users',
        'products',
        'orders',
        'order_items',
        'categories',
        'suppliers',
        'reviews',
        'wishlist',
        'activity_logs',
        'notifications'
    ];
    
    $missingTables = array_diff($requiredTables, $tables);
    $result['required_tables'] = $requiredTables;
    $result['missing_tables'] = array_values($missingTables);
    $result['all_tables_present'] = empty($missingTables);
    
    if (!empty($missingTables)) {
        $result['warning'] = 'Some required tables are missing';
    }
    
    echo json_encode($result, JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed',
        'error' => $e->getMessage(),
        'database' => DB_NAME,
        'host' => DB_HOST
    ], JSON_PRETTY_PRINT);
}
?>
