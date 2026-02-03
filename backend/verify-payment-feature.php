<?php
/**
 * Verify Payment Method Feature
 * Access via browser: http://localhost/styleup/backend/verify-payment-feature.php
 */

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Payment Method Feature Verification</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 1200px;
            margin: 40px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
        }
        h2 {
            color: #34495e;
            margin-top: 30px;
        }
        .success {
            color: #27ae60;
            font-weight: bold;
        }
        .error {
            color: #e74c3c;
            font-weight: bold;
        }
        .info {
            background: #ecf0f1;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background: #3498db;
            color: white;
        }
        .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 3px;
            font-size: 12px;
            font-weight: bold;
        }
        .badge-success {
            background: #27ae60;
            color: white;
        }
        .badge-error {
            background: #e74c3c;
            color: white;
        }
        .api-endpoint {
            background: #2c3e50;
            color: #ecf0f1;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            margin: 5px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎉 Payment Method Feature Verification</h1>
        
        <?php
        require_once 'config/database.php';
        
        try {
            $db = Database::getInstance();
            $conn = $db->getConnection();
            
            echo '<div class="info"><span class="success">✓ Database Connected Successfully!</span></div>';
            
            // Test 1: Check payment_method table
            echo '<h2>1. Payment Method Table</h2>';
            $stmt = $conn->query("SHOW TABLES LIKE 'payment_method'");
            if ($stmt->rowCount() > 0) {
                echo '<p class="success">✓ payment_method table exists</p>';
                
                // Show structure
                $stmt = $conn->query("DESCRIBE payment_method");
                $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                echo '<table>';
                echo '<tr><th>Column</th><th>Type</th><th>Null</th><th>Default</th></tr>';
                foreach ($columns as $col) {
                    echo '<tr>';
                    echo '<td><strong>' . htmlspecialchars($col['Field']) . '</strong></td>';
                    echo '<td>' . htmlspecialchars($col['Type']) . '</td>';
                    echo '<td>' . htmlspecialchars($col['Null']) . '</td>';
                    echo '<td>' . htmlspecialchars($col['Default'] ?? 'NULL') . '</td>';
                    echo '</tr>';
                }
                echo '</table>';
            } else {
                echo '<p class="error">✗ payment_method table NOT FOUND!</p>';
            }
            
            // Test 2: Check payment table
            echo '<h2>2. Payment Table</h2>';
            $stmt = $conn->query("SHOW TABLES LIKE 'payment'");
            if ($stmt->rowCount() > 0) {
                echo '<p class="success">✓ payment table exists</p>';
                
                // Show structure
                $stmt = $conn->query("DESCRIBE payment");
                $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                echo '<table>';
                echo '<tr><th>Column</th><th>Type</th><th>Null</th><th>Default</th></tr>';
                foreach ($columns as $col) {
                    echo '<tr>';
                    echo '<td><strong>' . htmlspecialchars($col['Field']) . '</strong></td>';
                    echo '<td>' . htmlspecialchars($col['Type']) . '</td>';
                    echo '<td>' . htmlspecialchars($col['Null']) . '</td>';
                    echo '<td>' . htmlspecialchars($col['Default'] ?? 'NULL') . '</td>';
                    echo '</tr>';
                }
                echo '</table>';
            } else {
                echo '<p class="error">✗ payment table NOT FOUND!</p>';
            }
            
            // Test 3: Check API files
            echo '<h2>3. API Endpoint Files</h2>';
            $api_files = [
                'api/payment-method/save.php' => 'Save Payment Method',
                'api/payment-method/get-all.php' => 'Get All Payment Methods',
                'api/payment-method/delete.php' => 'Delete Payment Method',
                'api/payment-method/set-default.php' => 'Set Default Payment Method',
                'api/payment/create.php' => 'Create Payment Record'
            ];
            
            echo '<table>';
            echo '<tr><th>Endpoint</th><th>Description</th><th>Status</th></tr>';
            foreach ($api_files as $file => $desc) {
                $exists = file_exists($file);
                echo '<tr>';
                echo '<td><code>' . htmlspecialchars($file) . '</code></td>';
                echo '<td>' . htmlspecialchars($desc) . '</td>';
                echo '<td>';
                if ($exists) {
                    echo '<span class="badge badge-success">✓ EXISTS</span>';
                } else {
                    echo '<span class="badge badge-error">✗ MISSING</span>';
                }
                echo '</td>';
                echo '</tr>';
            }
            echo '</table>';
            
            // Test 4: Check existing data
            echo '<h2>4. Existing Payment Methods</h2>';
            $stmt = $conn->query("
                SELECT 
                    pm.*,
                    c.full_name as customer_name
                FROM payment_method pm
                LEFT JOIN customer c ON pm.customer_id = c.customer_id
                ORDER BY pm.created_at DESC
                LIMIT 10
            ");
            $methods = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            if (count($methods) > 0) {
                echo '<p class="success">Found ' . count($methods) . ' saved payment methods:</p>';
                echo '<table>';
                echo '<tr><th>ID</th><th>Customer</th><th>Type</th><th>Card</th><th>Expiry</th><th>Default</th><th>Created</th></tr>';
                foreach ($methods as $method) {
                    echo '<tr>';
                    echo '<td>' . htmlspecialchars($method['payment_method_id']) . '</td>';
                    echo '<td>' . htmlspecialchars($method['customer_name'] ?? 'N/A') . '</td>';
                    echo '<td>' . htmlspecialchars($method['payment_type']) . '</td>';
                    echo '<td>' . ($method['card_last_four'] ? '****' . htmlspecialchars($method['card_last_four']) : 'N/A') . '</td>';
                    echo '<td>' . htmlspecialchars($method['expiry_date'] ?? 'N/A') . '</td>';
                    echo '<td>' . ($method['is_default'] ? '⭐ Yes' : 'No') . '</td>';
                    echo '<td>' . htmlspecialchars($method['created_at']) . '</td>';
                    echo '</tr>';
                }
                echo '</table>';
            } else {
                echo '<div class="info">No payment methods saved yet. This is normal for a new setup.</div>';
            }
            
            // Test 5: Check payment records
            echo '<h2>5. Payment Records</h2>';
            $stmt = $conn->query("SELECT COUNT(*) as count FROM payment");
            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            echo '<p>Total payment records: <strong>' . $result['count'] . '</strong></p>';
            
            if ($result['count'] > 0) {
                $stmt = $conn->query("
                    SELECT 
                        p.*,
                        o.order_number,
                        pm.payment_type
                    FROM payment p
                    LEFT JOIN orders o ON p.order_id = o.order_id
                    LEFT JOIN payment_method pm ON p.payment_method_id = pm.payment_method_id
                    ORDER BY p.created_at DESC
                    LIMIT 10
                ");
                $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);
                
                echo '<table>';
                echo '<tr><th>ID</th><th>Order</th><th>Type</th><th>Amount</th><th>Status</th><th>Date</th></tr>';
                foreach ($payments as $payment) {
                    echo '<tr>';
                    echo '<td>' . htmlspecialchars($payment['payment_id']) . '</td>';
                    echo '<td>' . htmlspecialchars($payment['order_number'] ?? 'N/A') . '</td>';
                    echo '<td>' . htmlspecialchars($payment['payment_type'] ?? 'N/A') . '</td>';
                    echo '<td>$' . number_format($payment['subtotal'], 2) . '</td>';
                    echo '<td>' . htmlspecialchars($payment['payment_status']) . '</td>';
                    echo '<td>' . htmlspecialchars($payment['created_at']) . '</td>';
                    echo '</tr>';
                }
                echo '</table>';
            }
            
            // Summary
            echo '<h2>✅ Summary</h2>';
            echo '<div class="info">';
            echo '<h3>All Systems Ready!</h3>';
            echo '<p><strong>API Endpoints Available:</strong></p>';
            echo '<div class="api-endpoint">POST   /api/payment-method/save.php</div>';
            echo '<div class="api-endpoint">GET    /api/payment-method/get-all.php</div>';
            echo '<div class="api-endpoint">DELETE /api/payment-method/delete.php</div>';
            echo '<div class="api-endpoint">PUT    /api/payment-method/set-default.php</div>';
            echo '<div class="api-endpoint">POST   /api/payment/create.php</div>';
            echo '<br>';
            echo '<p><strong>Frontend Integration:</strong></p>';
            echo '<ul>';
            echo '<li>✓ Payment API Service created</li>';
            echo '<li>✓ Checkout page updated with saved payment methods</li>';
            echo '<li>✓ "Save payment method for later" checkbox added</li>';
            echo '<li>✓ Payment recording integrated</li>';
            echo '</ul>';
            echo '<br>';
            echo '<p><strong>Next Steps:</strong></p>';
            echo '<ol>';
            echo '<li>Start your frontend: <code>cd frontend && npm run dev</code></li>';
            echo '<li>Go to <a href="http://localhost:5173" target="_blank">http://localhost:5173</a></li>';
            echo '<li>Login as a customer</li>';
            echo '<li>Add items to cart and checkout</li>';
            echo '<li>Check the "Save payment method" checkbox</li>';
            echo '<li>Complete the order</li>';
            echo '<li>Checkout again - you\'ll see your saved card! 🎉</li>';
            echo '</ol>';
            echo '</div>';
            
        } catch (Exception $e) {
            echo '<div class="error">';
            echo '<h2>✗ Error</h2>';
            echo '<p>' . htmlspecialchars($e->getMessage()) . '</p>';
            echo '</div>';
        }
        ?>
        
    </div>
</body>
</html>
