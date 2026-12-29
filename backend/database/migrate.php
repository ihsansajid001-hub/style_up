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
    $db = Database::getInstance()->getConnection();
    $migrator = new Migrator($db, __DIR__ . '/migrations');
    $applied = $migrator->run();
    echo $applied ? 'Applied: ' . implode(', ', $applied) . "\n" : "Database is already up to date\n";
    
    if (!$migrator->isPrivate()) {
        throw new RuntimeException('Warning: the tables can be read from outside the backend. Set DB_SCHEMA=shop and do not expose that schema in Supabase');
    }
    
    if (in_array('--demo', $argv, true)) {
        require __DIR__ . '/demo-data.php';
        echo addDemoData($db) ? "Demo data added, see README.md for the accounts\n" : "Demo data skipped: this shop already has users\n";
    }
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}
