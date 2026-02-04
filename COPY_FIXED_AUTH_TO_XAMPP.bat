@echo off
echo Copying fixed Auth files to XAMPP...
echo.

copy /Y "backend\includes\Auth.class.php" "C:\xampp\htdocs\styleup-api\includes\Auth.class.php"
copy /Y "backend\api\auth\register.php" "C:\xampp\htdocs\styleup-api\api\auth\register.php"

echo.
echo Files copied! Testing registration now...
echo.

curl -X POST http://localhost/styleup-api/api/auth/register.php -H "Content-Type: application/json" --data-raw "{\"email\":\"testsupp999@test.com\",\"password\":\"1234567@\",\"first_name\":\"Test\",\"last_name\":\"Supplier\",\"business_name\":\"Test Business\",\"phone\":\"+1234567890\",\"role\":\"SUPPLIER\"}"

echo.
echo.
pause
