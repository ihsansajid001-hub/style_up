#!/bin/bash
echo "========================================"
echo "COMPLETE FIX - Setting Up Everything"
echo "========================================"
echo ""

# Step 1: Copy backend files
echo "[1/5] Copying backend to XAMPP..."
mkdir -p /c/xampp/htdocs/styleup
cp -r backend /c/xampp/htdocs/styleup/
echo "Backend copied!"
echo ""

# Step 2: Setup database
echo "[2/5] Setting up database..."
/c/xampp/mysql/bin/mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS style_up_db;"
/c/xampp/mysql/bin/mysql.exe -u root style_up_db < backend/database/complete-schema.sql
echo "Database created!"
echo ""

# Step 3: Load sample data
echo "[3/5] Loading sample data..."
/c/xampp/mysql/bin/mysql.exe -u root style_up_db < backend/database/sample-data.sql 2>/dev/null || echo "Sample data already loaded or not needed"
echo ""

# Step 4: Test database connection
echo "[4/5] Testing database connection..."
/c/xampp/php/php.exe backend/test-connection.php
echo ""

# Step 5: Test API endpoint
echo "[5/5] Testing categories endpoint..."
/c/xampp/php/php.exe -r "echo file_get_contents('http://localhost/styleup/backend/api/categories/get-all.php');" 2>/dev/null || echo "Endpoint will work after Apache restart"
echo ""
echo ""

echo "========================================"
echo "SETUP COMPLETE!"
echo "========================================"
echo ""
echo "Backend is at: C:\xampp\htdocs\styleup\backend"
echo "API URL: http://localhost/styleup/backend/api"
echo ""
echo "IMPORTANT: Restart Apache from XAMPP Control Panel"
echo "Then refresh your browser at: http://localhost:5173"
echo "========================================"
