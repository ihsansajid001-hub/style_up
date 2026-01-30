@echo off
echo ========================================
echo Testing Apache Modules and CORS
echo ========================================
echo.

echo Opening test page...
start http://localhost/styleup-api/test-direct-cors.php

echo.
echo Check the browser for:
echo - mod_headers: Should be ENABLED
echo - mod_rewrite: Should be ENABLED
echo.
echo If either is DISABLED, you need to enable them in httpd.conf
echo.
pause
