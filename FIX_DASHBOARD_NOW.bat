@echo off
color 0A
echo ========================================
echo   ADMIN DASHBOARD REAL DATA FIX
echo ========================================
echo.
echo This script will help fix the dashboard
echo to show real data instead of zeros.
echo.
echo ========================================
echo   STEP 1: Diagnostic Check
echo ========================================
echo.
echo Opening diagnostic tool...
start http://localhost/styleup-api/backend/diagnose-admin-dashboard.php
echo.
echo Please check the browser window and verify:
echo   - Database connection is successful
echo   - Customer count shows 7
echo   - Supplier count shows 2
echo   - Recent customers are listed
echo.
pause
echo.

echo ========================================
echo   STEP 2: Test Backend API
echo ========================================
echo.
echo Opening backend API test...
start http://localhost/styleup-api/backend/test-dashboard-stats.php
echo.
echo Please verify the test shows real data.
echo.
pause
echo.

echo ========================================
echo   STEP 3: Frontend Instructions
echo ========================================
echo.
echo Now you need to:
echo.
echo 1. Make sure frontend is running:
echo    cd frontend
echo    npm run dev
echo.
echo 2. Open admin dashboard:
echo    http://localhost:5173
echo.
echo 3. Log in as admin
echo.
echo 4. Check the dashboard - should show real data
echo.
echo 5. Click "Refresh Data" button if needed
echo.
echo 6. Open browser console (F12) to see logs
echo.
echo ========================================
echo   IMPROVEMENTS MADE:
echo ========================================
echo.
echo [✓] Fixed token authentication
echo [✓] Added auto-refresh every 30 seconds
echo [✓] Added manual refresh button
echo [✓] Improved error handling
echo [✓] Added detailed logging
echo [✓] Created diagnostic tools
echo.
echo ========================================
echo   TROUBLESHOOTING:
echo ========================================
echo.
echo If still showing zeros:
echo.
echo 1. Check browser console (F12) for errors
echo 2. Verify API URL in frontend/.env:
echo    VITE_API_URL=http://localhost/styleup-api/api
echo 3. Make sure you're logged in as admin
echo 4. Clear browser cache and localStorage
echo 5. Log out and log in again
echo.
echo For detailed guide, see:
echo    DASHBOARD_REAL_DATA_FIX.md
echo.
echo ========================================
pause
