<?php
/**
 * Adds an admin, or gives an existing one a new password:
 *   php backend/database/create-admin.php you@example.com "Your Name"
 * The password is asked for, so it does not end up in the command history.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/../config/database.php';

$email = $argv[1] ?? '';
$name = $argv[2] ?? 'Admin';

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Usage: php backend/database/create-admin.php you@example.com \"Your Name\"\n");
    exit(1);
}

echo 'New password (at least 10 characters, visible while you type): ';
$password = trim((string)fgets(STDIN));

if (strlen($password) < 10) {
    fwrite(STDERR, "The password needs at least 10 characters\n");
    exit(1);
}

$db = Database::getInstance()->getConnection();
$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $db->prepare("SELECT admin_id FROM admin WHERE LOWER(email) = LOWER(?)");
$stmt->execute([$email]);
$adminId = $stmt->fetchColumn();

if ($adminId) {
    $db->prepare("UPDATE admin SET password = ? WHERE admin_id = ?")->execute([$hash, $adminId]);
    echo "Password changed for $email\n";
} else {
    $db->prepare("INSERT INTO admin (name, email, password) VALUES (?, ?, ?)")->execute([$name, $email, $hash]);
    echo "Admin $email created\n";
}
