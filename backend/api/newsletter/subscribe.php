<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    $email = strtolower(trim((string)($data['email'] ?? '')));
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
        Response::error('Please enter a valid email address', 400);
    }
    
    // The answer is the same for a known address, so nobody can look up who is subscribed
    Database::getInstance()->getConnection()
        ->prepare("INSERT INTO newsletter_subscriber (email) VALUES (:email) ON CONFLICT DO NOTHING")
        ->execute(['email' => $email]);
    
    Response::success([], 'Subscribed');
    
} catch (Exception $e) {
    error_log("Newsletter error: " . $e->getMessage());
    Response::serverError('Failed to subscribe');
}
