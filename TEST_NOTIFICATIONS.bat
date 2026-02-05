@echo off
echo ========================================
echo TESTING REAL NOTIFICATIONS SYSTEM
echo ========================================
echo.

cd /d "%~dp0"

echo Testing notification endpoints...
echo.

echo [1] Testing supplier notifications endpoint...
echo ========================================
curl -X GET "http://localhost/styleup-api/api/notifications/get-supplier-notifications.php" ^
     -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
     -H "Content-Type: application/json"

echo.
echo.

echo [2] Testing mark as read endpoint...
echo ========================================
curl -X POST "http://localhost/styleup-api/api/notifications/mark-as-read.php" ^
     -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
     -H "Content-Type: application/json" ^
     -d "{\"notification_id\": 1}"

echo.
echo.

echo [3] Testing mark all as read endpoint...
echo ========================================
curl -X POST "http://localhost/styleup-api/api/notifications/mark-all-as-read.php" ^
     -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
     -H "Content-Type: application/json"

echo.
echo.

echo ========================================
echo TEST COMPLETE
echo ========================================
echo.
echo Replace YOUR_TOKEN_HERE with actual token from:
echo - Login as supplier
echo - Open browser console
echo - Type: localStorage.getItem('token')
echo - Copy the token value
echo.
pause
