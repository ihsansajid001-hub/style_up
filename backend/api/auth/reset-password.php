<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/PasswordReset.class.php';
require_once __DIR__ . '/../../includes/ActivityLogger.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $token = is_string($input['token'] ?? null) ? $input['token'] : '';
    $password = is_string($input['password'] ?? null) ? $input['password'] : '';
    
    $userId = PasswordReset::finish(Database::getInstance()->getConnection(), $token, $password);
    (new ActivityLogger())->logUserActivity($userId, 'PASSWORD_CHANGED', 'Password reset by email');
    
    Response::success(null, 'Your password was changed');
    
} catch (InvalidArgumentException $e) {
    Response::error($e->getMessage(), 400);
} catch (Exception $e) {
    error_log('Reset password error: ' . $e->getMessage());
    Response::serverError('Something went wrong, please try again');
}
