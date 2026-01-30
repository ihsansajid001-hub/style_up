@echo off
echo ========================================
echo Testing User Management Endpoints
echo ========================================
echo.

echo 1. Testing Customers Endpoint...
echo.
curl -X GET "http://localhost/styleup-api/api/admin/users/get-all.php" ^
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9" ^
  -H "Content-Type: application/json"
echo.
echo.

echo 2. Testing Suppliers Endpoint...
echo.
curl -X GET "http://localhost/styleup-api/api/admin/suppliers/get-all.php" ^
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9" ^
  -H "Content-Type: application/json"
echo.
echo.

echo ========================================
echo Test Complete!
echo ========================================
pause
