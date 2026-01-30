@echo off
echo ========================================
echo   UPDATE GITHUB REPOSITORY
echo ========================================
echo.
echo This will push your latest changes to GitHub
echo.

REM Check if Git is installed
git --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed!
    pause
    exit /b 1
)

REM Check if in a git repository
if not exist ".git" (
    echo ERROR: Not a Git repository!
    echo Run SETUP_GITHUB.bat first
    pause
    exit /b 1
)

REM Show current status
echo Current changes:
echo.
git status --short
echo.

REM Ask for commit message
set /p COMMIT_MSG="Enter commit message (or press Enter for default): "

if "%COMMIT_MSG%"=="" (
    set COMMIT_MSG=Update: Latest changes
)

echo.
echo Adding all changes...
git add .

echo.
echo Creating commit: %COMMIT_MSG%
git commit -m "%COMMIT_MSG%"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo No changes to commit
    echo.
    pause
    exit /b 0
)

echo.
echo Pushing to GitHub...
git push

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   SUCCESS!
    echo ========================================
    echo.
    echo Changes pushed to GitHub successfully!
    echo.
) else (
    echo.
    echo ========================================
    echo   PUSH FAILED
    echo ========================================
    echo.
    echo Try: git push origin main
    echo.
)

pause
