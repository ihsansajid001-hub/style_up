@echo off
echo ========================================
echo Starting Frontend Dev Server
echo ========================================
echo.

cd frontend
echo Installing dependencies (if needed)...
call npm install
echo.

echo Starting dev server...
echo.
echo Frontend will be available at: http://localhost:5173
echo.
echo Press Ctrl+C to stop the server
echo ========================================
call npm run dev
