@echo off
echo Copying approval fix files...
copy "backend\api\auth\me.php" "C:\xampp\htdocs\styleup-api\api\auth\me.php" /Y
copy "backend\api\suppliers\approve.php" "C:\xampp\htdocs\styleup-api\api\suppliers\approve.php" /Y
echo.
echo Done! Now:
echo 1. Refresh your frontend (npm run dev might need restart)
echo 2. Tell suppliers to refresh their browser (Ctrl+F5)
echo 3. It will auto-refresh when approved
pause
