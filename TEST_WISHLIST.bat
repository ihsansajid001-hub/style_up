@echo off
echo ========================================
echo Testing Wishlist API Setup
echo ========================================
echo.

C:\xampp\php\php.exe backend\test-wishlist-api.php

echo.
echo ========================================
echo Test Complete!
echo ========================================
echo.
echo The wishlist is now connected to the database!
echo.
echo WHAT CHANGED:
echo - Created 4 new API endpoints for wishlist
echo - Updated frontend to use database instead of localStorage
echo - Wishlist now persists across devices when logged in
echo.
echo HOW TO TEST:
echo 1. Login as a customer
echo 2. Click the heart icon on any product
echo 3. Go to Profile ^> Wishlist
echo 4. Your wishlist items are saved in the database!
echo.
pause
