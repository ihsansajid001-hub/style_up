<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/Response.class.php';

try {
    $database = Database::getInstance();
    $conn = $database->getConnection();
    
    if ($conn) {
        // Test query
        $stmt = $conn->query("SELECT VERSION() as version");
        $result = $stmt->fetch();
        
        // Get all tables
        $tablesStmt = $conn->query("SHOW TABLES");
        $tables = $tablesStmt->fetchAll(PDO::FETCH_COLUMN);
        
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
        $tableDetails = [];
        
        // Get row count for each table
        foreach ($tables as $table) {
            try {
                $countStmt = $conn->query("SELECT COUNT(*) as count FROM `$table`");
                $count = $countStmt->fetch(PDO::FETCH_ASSOC)['count'];
                $tableDetails[$table] = ['row_count' => $count];
            } catch (Exception $e) {
                $tableDetails[$table] = ['error' => $e->getMessage()];
            }
        }
        
        Response::success([
            'database' => DB_NAME,
            'host' => DB_HOST,
            'mysql_version' => $result['version'],
            'php_version' => phpversion(),
            'status' => 'connected',
            'tables_count' => count($tables),
            'tables' => $tables,
            'table_details' => $tableDetails,
            'required_tables' => $requiredTables,
            'missing_tables' => array_values($missingTables),
            'all_tables_present' => empty($missingTables),
            'warning' => !empty($missingTables) ? 'Some required tables are missing' : null
        ], 'Database connection successful');
    } else {
        Response::error('Database connection failed', 500);
    }
} catch (Exception $e) {
    Response::error('Database connection failed: ' . $e->getMessage(), 500);
}
?>
