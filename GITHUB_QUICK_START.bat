@echo off
echo ========================================
echo   GITHUB QUICK START
echo ========================================
echo.
echo Choose an option:
echo.
echo 1. First time setup (Initialize and push to GitHub)
echo 2. Update existing repository (Push new changes)
echo 3. View current status
echo 4. View commit history
echo 5. Exit
echo.
set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" goto setup
if "%choice%"=="2" goto update
if "%choice%"=="3" goto status
if "%choice%"=="4" goto history
if "%choice%"=="5" goto end

:setup
echo.
echo Running first-time setup...
call SETUP_GITHUB.bat
goto end

:update
echo.
echo Updating repository...
call UPDATE_GITHUB.bat
goto end

:status
echo.
echo ========================================
echo   CURRENT STATUS
echo ========================================
echo.
git status
echo.
pause
goto end

:history
echo.
echo ========================================
echo   COMMIT HISTORY
echo ========================================
echo.
git log --oneline -10
echo.
pause
goto end

:end
