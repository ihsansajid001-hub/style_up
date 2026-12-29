<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/StripeClient.class.php';

// Which ways to pay the checkout can offer
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', 405);
}

Response::success(['stripe' => StripeClient::isConfigured(), 'cash_on_delivery' => true]);
