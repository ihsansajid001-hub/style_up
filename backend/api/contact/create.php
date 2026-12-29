<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $data = json_decode(file_get_contents('php://input'), true) ?: [];
    $name = trim((string)($data['name'] ?? ''));
    $email = trim((string)($data['email'] ?? ''));
    $message = trim((string)($data['message'] ?? ''));
    
    if ($name === '' || strlen($name) > 100 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
        Response::error('Please enter your name and a valid email address', 400);
    }
    if ($message === '' || strlen($message) > 5000) {
        Response::error('Please enter a message of at most 5000 characters', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Keeps one sender, or a script, from flooding the admin
    $stmt = $db->prepare("SELECT COUNT(*) as total, SUM(CASE WHEN LOWER(email) = LOWER(:email) THEN 1 ELSE 0 END) as own
                          FROM contact_message WHERE created_at > NOW() - INTERVAL '1 hour'");
    $stmt->execute(['email' => $email]);
    $recent = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($recent['own'] >= 5 || $recent['total'] >= 100) {
        Response::error('Too many messages, please try again later', 429);
    }
    
    $db->beginTransaction();
    $db->prepare("INSERT INTO contact_message (name, email, message) VALUES (:name, :email, :message)")
        ->execute(['name' => $name, 'email' => $email, 'message' => $message]);
    
    // Admins read it in their notifications
    $db->prepare("INSERT INTO notifications (notification_type, title, message, is_read, created_at)
                  VALUES ('ADMIN_NOTIFICATION', 'Contact message', :message, 0, NOW())")
        ->execute(['message' => "Contact message from $name ($email): $message"]);
    $db->commit();
    
    Response::success([], 'Message received');
    
} catch (Exception $e) {
    if (isset($db) && $db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Contact message error: " . $e->getMessage());
    Response::serverError('Failed to send your message');
}
