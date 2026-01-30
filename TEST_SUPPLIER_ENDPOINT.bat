@echo off
echo Testing Supplier Endpoint...
echo.
curl -X GET "http://localhost/styleup-api/api/admin/suppliers/get-all.php" ^
  -H "Authorization: Bearer test-token" ^
  -H "Content-Type: application/json"
echo.
echo.
pause
