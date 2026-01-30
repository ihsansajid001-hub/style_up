@echo off
echo ========================================
echo Adding Product Variants Table
echo ========================================
echo.

cd /d "%~dp0"

echo Running SQL script...
echo.

php -r "
$db = new PDO('mysql:host=localhost;dbname=styleup_db', 'root', '');
$sql = file_get_contents('backend/database/add-product-variants.sql');
$db->exec($sql);
echo 'Product variants table added successfully!\n';
"

echo.
echo ========================================
echo Done! Press any key to exit...
pause >nul
