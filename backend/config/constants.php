<?php
// Application constants
define('APP_NAME', 'Style Up');
define('APP_VERSION', '1.0.0');
define('APP_URL', 'http://localhost:5173');
define('API_URL', 'http://localhost/styleup-api');

// The key that signs login tokens is loaded in includes/Auth.class.php
define('JWT_EXPIRY', 86400); // 24 hours

// File upload settings
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('MAX_FILE_SIZE', 5242880); // 5MB
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

// Pagination
define('DEFAULT_PAGE_SIZE', 20);
define('MAX_PAGE_SIZE', 100);

// Timezone
date_default_timezone_set('UTC');
?>
