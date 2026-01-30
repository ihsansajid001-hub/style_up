@echo off
echo ========================================
echo   SETUP GITHUB REPOSITORY
echo ========================================
echo.
echo This script will help you push your project to GitHub
echo.
pause
echo.

REM Check if Git is installed
git --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Git is not installed!
    echo.
    echo Please install Git from: https://git-scm.com/download/win
    echo.
    pause
    exit /b 1
)

echo ✓ Git is installed
echo.

REM Check if already a git repository
if exist ".git" (
    echo ✓ Git repository already initialized
    echo.
) else (
    echo Initializing Git repository...
    git init
    echo ✓ Git repository initialized
    echo.
)

REM Check if .gitignore exists
if exist ".gitignore" (
    echo ✓ .gitignore file exists
    echo.
) else (
    echo Creating .gitignore file...
    echo node_modules/ > .gitignore
    echo .env >> .gitignore
    echo backend/uploads/* >> .gitignore
    echo *.ibd >> .gitignore
    echo *.frm >> .gitignore
    echo ✓ .gitignore created
    echo.
)

REM Configure Git (if not already configured)
git config user.name >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Git user not configured. Let's set it up:
    echo.
    set /p GIT_NAME="Enter your name: "
    set /p GIT_EMAIL="Enter your email: "
    git config --global user.name "%GIT_NAME%"
    git config --global user.email "%GIT_EMAIL%"
    echo ✓ Git user configured
    echo.
) else (
    echo ✓ Git user already configured
    echo.
)

REM Add all files
echo Adding all files to Git...
git add .
echo ✓ Files added
echo.

REM Create initial commit
echo Creating initial commit...
git commit -m "Initial commit: StyleUp E-commerce Platform"
if %ERRORLEVEL% EQU 0 (
    echo ✓ Initial commit created
    echo.
) else (
    echo Note: No changes to commit (already committed)
    echo.
)

echo ========================================
echo   NEXT STEPS
echo ========================================
echo.
echo 1. Create a new repository on GitHub:
echo    https://github.com/new
echo.
echo 2. Repository name: styleup (or your choice)
echo 3. Description: StyleUp - E-commerce Platform
echo 4. Choose Private or Public
echo 5. DO NOT initialize with README
echo 6. Click "Create repository"
echo.
echo 7. Copy your repository URL, for example:
echo    https://github.com/YOUR_USERNAME/styleup.git
echo.
pause
echo.

REM Get repository URL from user
set /p REPO_URL="Paste your GitHub repository URL: "

if "%REPO_URL%"=="" (
    echo.
    echo No URL provided. You can add it manually later:
    echo git remote add origin YOUR_REPO_URL
    echo git branch -M main
    echo git push -u origin main
    echo.
    pause
    exit /b 0
)

REM Check if remote already exists
git remote get-url origin >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo.
    echo Remote 'origin' already exists. Updating URL...
    git remote set-url origin %REPO_URL%
    echo ✓ Remote URL updated
    echo.
) else (
    echo.
    echo Adding remote repository...
    git remote add origin %REPO_URL%
    echo ✓ Remote added
    echo.
)

REM Rename branch to main
echo Renaming branch to main...
git branch -M main
echo ✓ Branch renamed
echo.

REM Push to GitHub
echo Pushing to GitHub...
echo.
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo   SUCCESS!
    echo ========================================
    echo.
    echo Your project has been pushed to GitHub!
    echo.
    echo Repository URL: %REPO_URL%
    echo.
    echo You can view it at:
    echo %REPO_URL:.git=%
    echo.
) else (
    echo.
    echo ========================================
    echo   PUSH FAILED
    echo ========================================
    echo.
    echo Possible issues:
    echo 1. Wrong repository URL
    echo 2. No permission to push
    echo 3. Authentication required
    echo.
    echo Try these commands manually:
    echo git remote -v
    echo git push -u origin main
    echo.
)

pause
