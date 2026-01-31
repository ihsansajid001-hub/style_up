@echo off
echo ========================================
echo  PUSHING TO GITHUB
echo ========================================
echo.
echo This will:
echo 1. Add all changes
echo 2. Commit with message
echo 3. Push to GitHub
echo.
pause

echo.
echo Step 1: Adding all files...
git add .

echo.
echo Step 2: Committing changes...
git commit -m "Fix wishlist system: Add validateToken, fix database columns, update auth context"

echo.
echo Step 3: Pushing to GitHub...
git push origin main

echo.
echo ========================================
echo  DONE!
echo ========================================
echo.
echo Your changes have been pushed to GitHub.
echo.
pause
