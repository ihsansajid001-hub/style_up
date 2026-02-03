@echo off
color 0A
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║         PAYMENT API ERROR - QUICK FIX                      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Problem: Payment methods returning HTML error instead of JSON
echo Cause: MySQL PDO driver not enabled in PHP
echo.
echo ════════════════════════════════════════════════════════════
echo   CHOOSE YOUR FIX METHOD:
echo ════════════════════════════════════════════════════════════
echo.
echo   [1] AUTO FIX (Recommended)
echo       - Automatically enables MySQL extensions
echo       - Creates backup of php.ini
echo       - You just need to restart Apache
echo.
echo   [2] MANUAL FIX
echo       - Shows you step-by-step instructions
echo       - You edit php.ini yourself
echo.
echo   [3] VIEW GUIDE
echo       - Opens detailed documentation
echo.
echo ════════════════════════════════════════════════════════════
echo.
choice /c 123 /n /m "Select option (1, 2, or 3): "

if errorlevel 3 goto guide
if errorlevel 2 goto manual
if errorlevel 1 goto auto

:auto
echo.
echo Running auto-fix...
call AUTO_FIX_PAYMENT_API.bat
goto end

:manual
echo.
echo Running manual fix guide...
call FIX_PAYMENT_API_ERROR.bat
goto end

:guide
echo.
echo Opening guide...
start PAYMENT_API_FIX_GUIDE.md
goto end

:end
echo.
echo Done!
pause
