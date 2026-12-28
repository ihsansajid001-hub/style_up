<?php
use PHPUnit\Framework\TestCase;

/**
 * Tests on a real database. The first test creates style_up_test with the migrations,
 * so this also proves that an empty database can be built.
 * Every test makes its own accounts and products.
 */
abstract class DatabaseTestCase extends TestCase {
    protected static $db;
    
    public static function setUpBeforeClass(): void {
        if (self::$db) {
            return;
        }
        if (getenv('DB_NAME') !== 'style_up_test') {
            throw new RuntimeException('The tests only run on the database style_up_test');
        }
        
        $server = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT, DB_USER, DB_PASS);
        $server->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $server->exec('DROP DATABASE IF EXISTS style_up_test');
        $server->exec('CREATE DATABASE style_up_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        
        self::$db = Database::getInstance()->getConnection();
        (new Migrator(self::$db, __DIR__ . '/../database/migrations'))->run();
    }
    
    protected function insert($table, $values) {
        $columns = array_keys($values);
        self::$db->prepare("INSERT INTO $table (" . implode(', ', $columns) . ') VALUES (:' . implode(', :', $columns) . ')')->execute($values);
        return (int)self::$db->lastInsertId();
    }
    
    protected function value($sql, $params = []) {
        $stmt = self::$db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchColumn();
    }
    
    private function user($role) {
        return $this->insert('users', ['email' => bin2hex(random_bytes(8)) . '@test.test', 'password' => 'x', 'role' => $role, 'status' => 'ACTIVE']);
    }
    
    protected function customer() {
        $userId = $this->user('CUSTOMER');
        $this->insert('customer', ['full_name' => 'Test Customer', 'email' => "customer$userId@test.test", 'user_id' => $userId]);
        $addressId = $this->insert('address', ['user_id' => $userId, 'address_line' => 'Street 1', 'city' => 'Brussels', 'state' => '',
                                               'postal_code' => '1000', 'country' => 'Belgium', 'is_default' => 1]);
        return ['user_id' => $userId, 'address_id' => $addressId];
    }
    
    protected function supplier() {
        $userId = $this->user('SUPPLIER');
        $supplierId = $this->insert('supplier', ['business_name' => 'Test Supplier', 'user_id' => $userId, 'approval_status' => 'APPROVED']);
        return ['user_id' => $userId, 'supplier_id' => $supplierId];
    }
    
    protected function product($supplierId, $price, $stock, $status = 'ACTIVE') {
        return $this->insert('products', [
            'product_name' => 'Test Product', 'price' => $price, 'stock_quantity' => $stock, 'supplier_id' => $supplierId,
            'category_id' => $this->value('SELECT MIN(category_id) FROM category'), 'status' => $status, 'approval_status' => 'APPROVED'
        ]);
    }
}
