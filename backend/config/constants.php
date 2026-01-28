<?php
// Application constants
define('APP_NAME', 'Style Up');
define('APP_VERSION', '1.0.0');
define('APP_URL', 'http://localhost:5173');
define('API_URL', 'http://localhost/styleup-api');

// JWT Secret Key (Change this in production!)
define('JWT_SECRET_KEY', 'your_super_secret_jwt_key_change_in_production');
define('JWT_EXPIRY', 86400); // 24 hours

// File upload settings
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('MAX_FILE_SIZE', 5242880); // 5MB
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

// Pagination
define('DEFAULT_PAGE_SIZE', 20);
define('MAX_PAGE_SIZE', 100);

// Email settings (for future use)
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USER', 'your_email@gmail.com');
define('SMTP_PASS', 'your_app_password');
define('SMTP_FROM', 'noreply@styleup.com');

// Admin settings
define('ADMIN_EMAIL', 'admin@styleup.com');
define('ADMIN_DEFAULT_PASSWORD', 'Admin@123');

// Timezone
date_default_timezone_set('UTC');
?>
