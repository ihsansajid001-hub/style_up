<?php
require_once __DIR__ . '/config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    
    echo "<h2>Trash Table Structure:</h2>";
    $stmt = $db->query("DESCRIBE trash");
    echo "<pre>";
    print_r($stmt->fetchAll(PDO::FETCH_ASSOC));
    echo "</pre>";
    
    echo "<h2>Trash Table Contents:</h2>";
    $stmt = $db->query("SELECT * FROM trash ORDER BY delete_date DESC LIMIT 10");
    echo "<pre>";
    print_r($stmt->fetchAll(PDO::FETCH_ASSOC));
    echo "</pre>";
    
    echo "<h2>Admin Table:</h2>";
    $stmt = $db->query("SELECT admin_id, email FROM admin");
    echo "<pre>";
    print_r($stmt->fetchAll(PDO::FETCH_ASSOC));
    echo "</pre>";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
