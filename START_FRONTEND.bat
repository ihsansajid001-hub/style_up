@echo off
echo ========================================
echo STYLE UP - START FRONTEND
echo ========================================
echo.

if not exist "frontend\node_modules" (
    echo Installing dependencies...
    cd frontend
    call npm install
    cd ..
)

echo Starting development server...
echo.
echo Frontend will open at: http://localhost:5173
echo.
echo Press Ctrl+C to stop the server
echo.

cd frontend
npm run dev
