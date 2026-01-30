<!DOCTYPE html>
<html>
<head>
    <title>My Categories</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 50px auto;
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
            color: #333;
            border-bottom: 3px solid #4CAF50;
            padding-bottom: 10px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background-color: #4CAF50;
            color: white;
        }
        tr:hover {
            background-color: #f5f5f5;
        }
        .badge {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
        }
        .badge-active {
            background-color: #4CAF50;
            color: white;
        }
        .badge-inactive {
            background-color: #f44336;
            color: white;
        }
        .count {
            font-size: 24px;
            color: #4CAF50;
            font-weight: bold;
        }
        .info {
            background: #e3f2fd;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            border-left: 4px solid #2196F3;
        }
        .error {
            background: #ffebee;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            border-left: 4px solid #f44336;
            color: #c62828;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📦 My Categories Database</h1>
        
        <?php
        require_once __DIR__ . '/config/database.php';
        
        try {
            $db = Database::getInstance()->getConnection();
            
            // Get all categories
            $stmt = $db->query("SELECT * FROM category ORDER BY category_name ASC");
            $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
            $count = count($categories);
            
            echo "<div class='info'>";
            echo "<strong>Total Categories:</strong> <span class='count'>$count</span>";
            echo "</div>";
            
            if ($count > 0) {
                echo "<table>";
                echo "<thead>";
                echo "<tr>";
                echo "<th>ID</th>";
                echo "<th>Name</th>";
                echo "<th>Description</th>";
                echo "<th>Image URL</th>";
                echo "<th>Status</th>";
                echo "<th>Created</th>";
                echo "</tr>";
                echo "</thead>";
                echo "<tbody>";
                
                foreach ($categories as $cat) {
                    $status = $cat['is_active'] ? 
                        "<span class='badge badge-active'>ACTIVE</span>" : 
                        "<span class='badge badge-inactive'>INACTIVE</span>";
                    
                    $description = $cat['description'] ? 
                        htmlspecialchars(substr($cat['description'], 0, 50)) . '...' : 
                        '<em>No description</em>';
                    
                    $image = $cat['image_url'] ? 
                        htmlspecialchars(substr($cat['image_url'], 0, 30)) . '...' : 
                        '<em>No image</em>';
                    
                    echo "<tr>";
                    echo "<td>{$cat['category_id']}</td>";
                    echo "<td><strong>" . htmlspecialchars($cat['category_name']) . "</strong></td>";
                    echo "<td>$description</td>";
                    echo "<td>$image</td>";
                    echo "<td>$status</td>";
                    echo "<td>" . date('M d, Y', strtotime($cat['created_at'])) . "</td>";
                    echo "</tr>";
                }
                
                echo "</tbody>";
                echo "</table>";
                
                echo "<div class='info' style='margin-top: 30px;'>";
                echo "<strong>✅ Success!</strong> Your categories are in the database and ready to use.";
                echo "<br><br>";
                echo "<strong>Next Steps:</strong>";
                echo "<ol>";
                echo "<li>Refresh your admin panel</li>";
                echo "<li>Go to the Categories section</li>";
                echo "<li>You should now see all $count categories</li>";
                echo "</ol>";
                echo "</div>";
                
            } else {
                echo "<div class='info'>";
                echo "<strong>No categories found.</strong> You can create categories from the admin panel.";
                echo "</div>";
            }
            
        } catch (Exception $e) {
            echo "<div class='error'>";
            echo "<strong>Error:</strong> " . htmlspecialchars($e->getMessage());
            echo "</div>";
        }
        ?>
    </div>
</body>
</html>
