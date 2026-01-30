<?php
// Test if CORS headers are being sent
header('Content-Type: text/plain');

echo "==============================================\n";
echo "CORS HEADERS TEST\n";
echo "==============================================\n\n";

echo "Testing if CORS headers are being sent...\n\n";

// Include CORS config
require_once __DIR__ . '/config/cors.php';

echo "Headers that should be sent:\n";
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";

$headers = headers_list();
foreach ($headers as $header) {
    echo "✓ $header\n";
}

echo "\n";
echo "==============================================\n";
echo "APACHE CONFIGURATION CHECK\n";
echo "==============================================\n\n";

// Check if mod_headers is enabled
if (function_exists('apache_get_modules')) {
    $modules = apache_get_modules();
    if (in_array('mod_headers', $modules)) {
        echo "✓ mod_headers is ENABLED\n";
    } else {
        echo "✗ mod_headers is DISABLED\n";
        echo "  Enable it in Apache configuration\n";
    }
    
    if (in_array('mod_rewrite', $modules)) {
        echo "✓ mod_rewrite is ENABLED\n";
    } else {
        echo "✗ mod_rewrite is DISABLED\n";
    }
} else {
    echo "⚠ Cannot check Apache modules (not running as Apache module)\n";
}

echo "\n";
echo "==============================================\n";
echo "HTACCESS CHECK\n";
echo "==============================================\n\n";

if (file_exists(__DIR__ . '/.htaccess')) {
    echo "✓ .htaccess file exists\n";
    echo "\nContent:\n";
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    echo file_get_contents(__DIR__ . '/.htaccess');
    echo "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
} else {
    echo "✗ .htaccess file NOT FOUND\n";
}

echo "\n";
echo "==============================================\n";
echo "RECOMMENDATIONS\n";
echo "==============================================\n\n";

echo "1. Make sure Apache is restarted after .htaccess changes\n";
echo "2. Check that AllowOverride is set to 'All' in Apache config\n";
echo "3. Verify mod_headers is enabled\n";
echo "4. Test from browser: http://localhost/styleup-api/test-cors-headers.php\n";
echo "\n";
?>
