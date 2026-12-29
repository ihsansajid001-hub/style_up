<?php
/**
 * Puts products of unpaid orders back in stock: php backend/database/release-unpaid.php
 * New orders do this too. Run it every 10 minutes on a shop that is online.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/Payments.class.php';

Payments::releaseExpired(Database::getInstance()->getConnection(), 100);
