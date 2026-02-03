<?php
echo "=== PHP EXTENSIONS CHECK ===\n\n";

echo "PHP Version: " . phpversion() . "\n\n";

echo "PDO Available: " . (extension_loaded('pdo') ? 'YES' : 'NO') . "\n";
echo "PDO MySQL Available: " . (extension_loaded('pdo_mysql') ? 'YES' : 'NO') . "\n";
echo "MySQLi Available: " . (extension_loaded('mysqli') ? 'YES' : 'NO') . "\n\n";

echo "All Loaded Extensions:\n";
$extensions = get_loaded_extensions();
sort($extensions);
foreach ($extensions as $ext) {
    if (stripos($ext, 'pdo') !== false || stripos($ext, 'mysql') !== false) {
        echo "  - $ext\n";
    }
}

echo "\n=== PDO DRIVERS ===\n";
if (extension_loaded('pdo')) {
    $drivers = PDO::getAvailableDrivers();
    if (empty($drivers)) {
        echo "NO PDO DRIVERS AVAILABLE!\n";
    } else {
        foreach ($drivers as $driver) {
            echo "  - $driver\n";
        }
    }
} else {
    echo "PDO extension not loaded!\n";
}

echo "\n=== PHP INI FILE ===\n";
echo php_ini_loaded_file() . "\n";
?>
