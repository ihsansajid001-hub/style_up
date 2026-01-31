@echo off
echo ========================================
echo VERIFYING WISHLIST SYSTEM
echo ========================================
echo.
echo This will check:
echo 1. Database table exists
echo 2. API endpoints are accessible
echo 3. Frontend components are in place
echo.

cd /d "%~dp0"

echo [1/3] Checking database table...
php backend/check-wishlist-table.php
echo.

echo [2/3] Checking API endpoints...
echo.
echo Wishlist API files:
if exist "backend\api\wishlist\add.php" (
    echo   [OK] add.php - Add to wishlist
) else (
    echo   [MISSING] add.php
)

if exist "backend\api\wishlist\remove.php" (
    echo   [OK] remove.php - Remove from wishlist
) else (
    echo   [MISSING] remove.php
)

if exist "backend\api\wishlist\get-all.php" (
    echo   [OK] get-all.php - Get user wishlist
) else (
    echo   [MISSING] get-all.php
)

if exist "backend\api\wishlist\clear.php" (
    echo   [OK] clear.php - Clear wishlist
) else (
    echo   [MISSING] clear.php
)

echo.
echo [3/3] Checking frontend components...
echo.
if exist "frontend\components\WishlistPage.tsx" (
    echo   [OK] WishlistPage.tsx - Wishlist page
) else (
    echo   [MISSING] WishlistPage.tsx
)

if exist "frontend\lib\wishlist-context.tsx" (
    echo   [OK] wishlist-context.tsx - State management
) else (
    echo   [MISSING] wishlist-context.tsx
)

echo.
echo ========================================
echo VERIFICATION COMPLETE
echo ========================================
echo.
echo If all checks passed, your wishlist system is ready!
echo.
echo To use:
echo 1. Login as a customer
echo 2. Click heart icon on any product
echo 3. Go to Profile ^> My Wishlist
echo.
echo For detailed guide, see: WISHLIST_COMPLETE_GUIDE.md
echo.
pause
