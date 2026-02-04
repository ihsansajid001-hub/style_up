@echo off
echo Testing Supplier Registration via HTTP...
echo.

curl -X POST http://localhost/styleup-api/api/auth/register.php ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"testsupp%random%@test.com\",\"password\":\"1234567@\",\"first_name\":\"Test\",\"last_name\":\"Supplier\",\"business_name\":\"Test Business\",\"phone\":\"+1234567890\",\"role\":\"SUPPLIER\"}"

echo.
echo.
pause
