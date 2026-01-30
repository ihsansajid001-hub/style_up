<?php
// CORS Configuration
// Note: CORS headers are set in .htaccess to avoid duplicate headers
// This file only handles OPTIONS requests and sets Content-Type

// Clear any previous output
if (ob_get_level()) {
    ob_clean();
}

// Only set Content-Type header (CORS headers are in .htaccess)
header('Content-Type: application/json; charset=UTF-8');

// Handle preflight OPTIONS request immediately
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}
?>
