<?php
/**
 * Runs the API on your own computer without Apache or Docker, from the project folder:
 *   php -S 127.0.0.1:8080 -t backend backend/local-server.php
 * PHP's own server does not read .htaccess, so this file decides what may be opened:
 * the API and uploaded images, nothing else (not .env, not the database scripts).
 */
if (PHP_SAPI !== 'cli-server') {
    http_response_code(404);
    exit;
}

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (preg_match('#^/(api/[\w/-]+\.php|uploads/[\w-]+\.(png|jpe?g|gif|webp))$#Di', (string)$path)) {
    return false;
}

http_response_code(404);
header('Content-Type: application/json; charset=UTF-8');
echo json_encode(['success' => false, 'message' => 'Not found']);
