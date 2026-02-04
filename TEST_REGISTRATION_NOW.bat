@echo off
echo Testing Registration...
echo.

curl -X POST http://localhost/styleup-api/api/auth/register.php -H "Content-Type: application/json" -d "{\"email\":\"testsupp999@test.com\",\"password\":\"1234567@\",\"first_name\":\"Test\",\"last_name\":\"Supplier\",\"business_name\":\"Test Business\",\"phone\":\"+1234567890\",\"role\":\"SUPPLIER\"}"

echo.
echo.
echo Checking PHP error log...
powershell -Command "Get-Content C:\xampp\php\logs\php_error_log -Tail 10"

pause
