@echo off
echo ========================================
echo Enabling Apache Modules
echo ========================================
echo.
echo This will enable mod_headers and mod_rewrite
echo which are required for CORS to work.
echo.
pause

PowerShell -ExecutionPolicy Bypass -File "%~dp0enable-apache-modules.ps1"
