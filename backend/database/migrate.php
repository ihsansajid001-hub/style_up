<?php
/**
 * Creates or updates the database: php backend/database/migrate.php [--demo]
 * --demo also adds sample accounts and products to an empty shop.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/Migrator.class.php';

try {
    $server = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';charset=' . DB_CHARSET, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    $name = str_replace('`', '', DB_NAME);
    $exists = $server->prepare("SELECT 1 FROM information_schema.schemata WHERE schema_name = ?");
    $exists->execute([$name]);
    if (!$exists->fetchColumn()) {
        $server->exec("CREATE DATABASE `$name` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        echo "Created database $name\n";
    }
    
    $db = Database::getInstance()->getConnection();
    $applied = (new Migrator($db, __DIR__ . '/migrations'))->run();
    echo $applied ? 'Applied: ' . implode(', ', $applied) . "\n" : "Database is already up to date\n";
    
    if (in_array('--demo', $argv, true)) {
        require __DIR__ . '/demo-data.php';
        echo addDemoData($db) ? "Demo data added, see README.md for the accounts\n" : "Demo data skipped: this shop already has users\n";
    }
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
