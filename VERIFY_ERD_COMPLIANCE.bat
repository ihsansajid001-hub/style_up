@echo off
echo ========================================
echo ERD COMPLIANCE VERIFICATION
echo ========================================
echo.
echo This script will verify your database matches the ERD diagram
echo.
pause

php backend/verify-erd-compliance.php

echo.
echo ========================================
echo Verification Complete!
echo ========================================
pause
