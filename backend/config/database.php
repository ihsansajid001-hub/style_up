<?php
// Database configuration
require_once __DIR__ . '/../includes/Env.class.php';

define('DB_HOST', Env::get('DB_HOST', 'localhost'));
define('DB_PORT', Env::get('DB_PORT', '5432'));
define('DB_NAME', Env::get('DB_NAME', 'postgres'));
define('DB_USER', Env::get('DB_USER', 'postgres'));
define('DB_PASS', Env::get('DB_PASS', ''));
// "require" encrypts the connection. "verify-full" also checks that it really is our server,
// that needs the certificate file of the provider in DB_SSLROOTCERT.
define('DB_SSLMODE', Env::get('DB_SSLMODE', 'require'));
define('DB_SSLROOTCERT', Env::get('DB_SSLROOTCERT', ''));
// The schema that holds our tables. Never "public", Supabase opens that one to the web.
define('DB_SCHEMA', preg_replace('/[^a-z0-9_]/', '', Env::get('DB_SCHEMA', 'shop')));

class Database {
    private static $instance = null;
    private $conn = null;
    
    private function __construct() {
        // Private constructor for singleton
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new Database();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        if ($this->conn === null) {
            try {
                $dsn = 'pgsql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';sslmode=' . DB_SSLMODE
                     . (DB_SSLROOTCERT !== '' ? ';sslrootcert=' . DB_SSLROOTCERT : '') . ';connect_timeout=10';
                $this->conn = new PDO($dsn, DB_USER, DB_PASS, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    // Sends a query and its values in one trip instead of three. The values still travel separately
                    constant(class_exists('Pdo\Pgsql') ? 'Pdo\Pgsql::ATTR_DISABLE_PREPARES' : 'PDO::PGSQL_ATTR_DISABLE_PREPARES') => true,
                    // Keeps the connection open between requests, connecting to an online database is slow
                    PDO::ATTR_PERSISTENT => Env::get('DB_PERSISTENT', '0') === '1'
                ]);
                // All times leave the API in UTC, frontend/lib/dates.ts shows them in the visitor's own time
                $this->conn->exec('SET search_path TO ' . DB_SCHEMA . "; SET TIME ZONE 'UTC'");
            } catch(PDOException $e) {
                error_log("Connection error: " . $e->getMessage());
                throw new Exception("Database connection failed");
            }
        }
        return $this->conn;
    }
    
    public function closeConnection() {
        $this->conn = null;
    }
}
?>
