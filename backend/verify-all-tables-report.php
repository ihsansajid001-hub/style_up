<?php
require_once 'config/database.php';

$db = Database::getInstance();
$conn = $db->getConnection();

// Define all 19 tables to check
$tables = [
    'users' => 'User accounts (admin, supplier, customer)',
    'categories' => 'Product categories',
    'products' => 'Product listings',
    'product_variants' => 'Product size/color variants',
    'cart' => 'Shopping cart items',
    'wishlist' => 'Customer wishlists',
    'addresses' => 'Customer delivery addresses',
    'orders' => 'Customer orders',
    'order_items' => 'Items in each order',
    'payments' => 'Payment transactions',
    'payment_methods' => 'Available payment methods',
    'notifications' => 'System notifications',
    'activity_logs' => 'User activity tracking',
    'trash' => 'Soft-deleted items',
    'pending_products' => 'Products awaiting approval',
    'supplier_products' => 'Supplier product submissions',
    'order_comments' => 'Order status comments',
    'product_analytics' => 'Product view/click analytics',
    'discount_codes' => 'Discount/promo codes'
];

$results = [];
$totalTables = count($tables);
$tablesFound = 0;
$tablesWithData = 0;
$tablesEmpty = 0;
$tablesMissing = 0;

foreach ($tables as $table => $description) {
    $tableInfo = [
        'name' => $table,
        'description' => $description,
        'exists' => false,
        'row_count' => 0,
        'columns' => [],
        'sample_data' => [],
        'status' => 'NOT FOUND',
        'color' => 'red'
    ];
    
    try {
        $stmt = $conn->query("SHOW TABLES LIKE '$table'");
        if ($stmt->rowCount() > 0) {
            $tableInfo['exists'] = true;
            $tablesFound++;
            
            // Get row count
            $countStmt = $conn->query("SELECT COUNT(*) as count FROM `$table`");
            $tableInfo['row_count'] = $countStmt->fetch(PDO::FETCH_ASSOC)['count'];
            
            // Get column count
            $structStmt = $conn->query("DESCRIBE `$table`");
            $tableInfo['columns'] = $structStmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Get sample data
            $sampleStmt = $conn->query("SELECT * FROM `$table` LIMIT 2");
            $tableInfo['sample_data'] = $sampleStmt->fetchAll(PDO::FETCH_ASSOC);
            
            if ($tableInfo['row_count'] > 0) {
                $tableInfo['status'] = 'ACTIVE';
                $tableInfo['color'] = 'green';
                $tablesWithData++;
            } else {
                $tableInfo['status'] = 'EMPTY';
                $tableInfo['color'] = 'orange';
                $tablesEmpty++;
            }
        } else {
            $tablesMissing++;
        }
    } catch (Exception $e) {
        $tableInfo['error'] = $e->getMessage();
        $tableInfo['status'] = 'ERROR';
        $tableInfo['color'] = 'red';
    }
    
    $results[$table] = $tableInfo;
}
?>
<!DOCTYPE html>
<html>
<head>
    <title>Database Tables Verification Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 { font-size: 32px; margin-bottom: 10px; }
        .header p { font-size: 16px; opacity: 0.9; }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .summary-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .summary-card h3 { font-size: 36px; margin-bottom: 5px; }
        .summary-card p { color: #666; font-size: 14px; }
        .summary-card.total { border-left: 4px solid #667eea; }
        .summary-card.found { border-left: 4px solid #10b981; }
        .summary-card.active { border-left: 4px solid #3b82f6; }
        .summary-card.empty { border-left: 4px solid #f59e0b; }
        .summary-card.missing { border-left: 4px solid #ef4444; }
        .tables-grid {
            padding: 30px;
            display: grid;
            gap: 20px;
        }
        .table-card {
            background: white;
            border: 2px solid #e5e7eb;
            border-radius: 10px;
            overflow: hidden;
            transition: all 0.3s;
        }
        .table-card:hover {
            box-shadow: 0 5px 20px rgba(0,0,0,0.1);
            transform: translateY(-2px);
        }
        .table-card.green { border-left: 5px solid #10b981; }
        .table-card.orange { border-left: 5px solid #f59e0b; }
        .table-card.red { border-left: 5px solid #ef4444; }
        .table-header {
            padding: 20px;
            background: #f9fafb;
            border-bottom: 1px solid #e5e7eb;
        }
        .table-header h3 {
            font-size: 20px;
            margin-bottom: 5px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .table-header p { color: #666; font-size: 14px; }
        .status-badge {
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
        }
        .status-badge.active { background: #d1fae5; color: #065f46; }
        .status-badge.empty { background: #fef3c7; color: #92400e; }
        .status-badge.missing { background: #fee2e2; color: #991b1b; }
        .table-body {
            padding: 20px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #f3f4f6;
        }
        .info-row:last-child { border-bottom: none; }
        .info-label { font-weight: 600; color: #374151; }
        .info-value { color: #6b7280; }
        .columns-list {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 10px;
        }
        .column-tag {
            background: #e0e7ff;
            color: #3730a3;
            padding: 4px 12px;
            border-radius: 15px;
            font-size: 12px;
        }
        .sample-data {
            margin-top: 15px;
            padding: 15px;
            background: #f9fafb;
            border-radius: 8px;
            font-size: 12px;
            max-height: 200px;
            overflow: auto;
        }
        .sample-data pre {
            white-space: pre-wrap;
            word-wrap: break-word;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🗄️ Database Tables Verification Report</h1>
            <p>Complete analysis of all 19 tables in your database</p>
            <p style="margin-top: 10px; font-size: 14px;">Generated: <?php echo date('F j, Y - g:i A'); ?></p>
        </div>

        <div class="summary">
            <div class="summary-card total">
                <h3><?php echo $totalTables; ?></h3>
                <p>Total Tables</p>
            </div>
            <div class="summary-card found">
                <h3><?php echo $tablesFound; ?></h3>
                <p>Tables Found</p>
            </div>
            <div class="summary-card active">
                <h3><?php echo $tablesWithData; ?></h3>
                <p>With Data</p>
            </div>
            <div class="summary-card empty">
                <h3><?php echo $tablesEmpty; ?></h3>
                <p>Empty Tables</p>
            </div>
            <div class="summary-card missing">
                <h3><?php echo $tablesMissing; ?></h3>
                <p>Missing Tables</p>
            </div>
        </div>

        <div class="tables-grid">
            <?php foreach ($results as $table => $info): ?>
            <div class="table-card <?php echo $info['color']; ?>">
                <div class="table-header">
                    <h3>
                        <span><?php echo $info['name']; ?></span>
                        <span class="status-badge <?php echo strtolower($info['status']); ?>">
                            <?php echo $info['status']; ?>
                        </span>
                    </h3>
                    <p><?php echo $info['description']; ?></p>
                </div>
                <div class="table-body">
                    <?php if ($info['exists']): ?>
                        <div class="info-row">
                            <span class="info-label">Total Rows:</span>
                            <span class="info-value"><?php echo number_format($info['row_count']); ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Total Columns:</span>
                            <span class="info-value"><?php echo count($info['columns']); ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Columns:</span>
                        </div>
                        <div class="columns-list">
                            <?php foreach ($info['columns'] as $col): ?>
                                <span class="column-tag"><?php echo $col['Field']; ?></span>
                            <?php endforeach; ?>
                        </div>
                        
                        <?php if (!empty($info['sample_data'])): ?>
                        <div class="sample-data">
                            <strong>Sample Data (First 2 Rows):</strong>
                            <pre><?php echo json_encode($info['sample_data'], JSON_PRETTY_PRINT); ?></pre>
                        </div>
                        <?php endif; ?>
                    <?php else: ?>
                        <div class="info-row">
                            <span class="info-label" style="color: #ef4444;">❌ Table does not exist in database</span>
                        </div>
                    <?php endif; ?>
                    
                    <?php if (isset($info['error'])): ?>
                        <div class="info-row">
                            <span class="info-label" style="color: #ef4444;">Error:</span>
                            <span class="info-value"><?php echo $info['error']; ?></span>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
    </div>
</body>
</html>
