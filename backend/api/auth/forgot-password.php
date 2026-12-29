<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/PasswordReset.class.php';
require_once __DIR__ . '/../../includes/Mailer.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $email = is_string($input['email'] ?? null) ? trim($input['email']) : '';
    
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        Response::error('Please enter a valid email address', 400);
    }
    if (!Mailer::isConfigured()) {
        error_log('Password reset: MAIL_HOST and MAIL_FROM are not set');
        Response::error('Password reset by email is not available right now, please use the contact form', 503);
    }
    
    $token = PasswordReset::request(Database::getInstance()->getConnection(), $email);
    
    // The answer is always the same and goes out before the email is sent,
    // so neither its text nor its speed shows whether the account exists
    ob_start();
    register_shutdown_function(function () use ($token, $email) {
        header('Content-Length: ' . ob_get_length());
        ob_end_flush();
        flush();
        
        if ($token === null) {
            return;
        }
        
        // After the # the browser keeps the secret to itself, it never reaches a server log
        $link = rtrim(Env::get('APP_URL', 'http://localhost:5173'), '/') . "/reset-password#$token";
        try {
            Mailer::send($email, 'Choose a new password', "Hello,\n\n"
                . "You asked for a new password for your Style Up account. Choose one here:\n\n$link\n\n"
                . 'The link works once, for ' . PasswordReset::VALID_MINUTES . " minutes.\n\n"
                . "Did you not ask for this? Then you can ignore this email, your password stays the same.\n\nStyle Up\n");
        } catch (Exception $e) {
            error_log('Password reset email: ' . $e->getMessage());
        }
    });
    
    Response::success(null, 'If this account exists, we sent an email with a link');
    
} catch (Exception $e) {
    error_log('Forgot password error: ' . $e->getMessage());
    Response::serverError('Something went wrong, please try again');
}
