<?php
/**
 * Verify if the fix has been applied to XAMPP
 */

echo "<h2>Checking if Fix is Applied</h2>";
echo "<pre>";

$files_to_check = [
    'api/payment-method/get-all.php',
    'api/payment-method/save.php',
    'api/payment-method/delete.php',
    'api/payment-method/set-default.php'
];

$all_fixed = true;

foreach ($files_to_check as $file) {
    echo "\nChecking: $file\n";
    
    if (!file_exists($file)) {
        echo "  ✗ File not found!\n";
        $all_fixed = false;
        continue;
    }
    
    $content = file_get_contents($file);
    
    // Check if it has the OLD broken code
    if (strpos($content, '$auth->verify()') !== false) {
        echo "  ✗ STILL HAS OLD CODE - Fix NOT applied!\n";
        echo "  Found: \$auth->verify() (this is wrong)\n";
        $all_fixed = false;
    }
    // Check if it has the NEW fixed code
    else if (strpos($content, '$auth->validateToken()') !== false) {
        echo "  ✓ Fix applied! Has \$auth->validateToken()\n";
    }
    else {
        echo "  ? Cannot determine - file might be different\n";
    }
}

echo "\n========================================\n";

if ($all_fixed) {
    echo "✓✓✓ ALL FILES ARE FIXED! ✓✓✓\n";
    echo "\nYour checkout should work now!\n";
    echo "Try adding items to cart and checkout.\n";
} else {
    echo "✗✗✗ FIX NOT APPLIED YET! ✗✗✗\n";
    echo "\nYou need to run: COPY_FILES_ONLY.bat\n";
    echo "Then restart Apache in XAMPP Control Panel\n";
}

echo "========================================\n";
echo "</pre>";
?>
