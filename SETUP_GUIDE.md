# 🚀 Style Up - Complete Setup Guide

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js** (v18.0.0 or higher) - [Download](https://nodejs.org/)
- [ ] **npm** (v9.0.0 or higher) - Comes with Node.js
- [ ] **PHP** (v8.0 or higher) - [Download](https://www.php.net/downloads)
- [ ] **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
- [ ] **XAMPP/WAMP/MAMP** (recommended) - [Download XAMPP](https://www.apachefriends.org/)

---

## 🎯 Quick Start (5 Minutes)

### Step 1: Install Node.js
1. Download Node.js from https://nodejs.org/
2. Run the installer
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Install Frontend Dependencies
```bash
# In the project root directory
npm install
```

### Step 3: Setup Backend (PHP + MySQL)

#### Option A: Using XAMPP (Recommended)

1. **Install XAMPP**
   - Download from https://www.apachefriends.org/
   - Install and start Apache + MySQL

2. **Copy Backend Files**
   ```bash
   # Windows
   xcopy /E /I backend C:\xampp\htdocs\styleup-api
   
   # Mac/Linux
   cp -r backend /Applications/XAMPP/htdocs/styleup-api
   ```

3. **Create Database**
   - Open http://localhost/phpmyadmin
   - Click "New" to create database
   - Name it: `styleup_db`
   - Click "Import" tab
   - Choose file: `backend/database/schema.sql`
   - Click "Go"

4. **Configure Database Connection**
   - Edit `C:\xampp\htdocs\styleup-api\config\database.php`
   - Update credentials if needed (default: root with no password)

5. **Test Backend**
   - Visit: http://localhost/styleup-api/test-connection.php
   - You should see: "Database connection successful"

### Step 4: Run the Application
```bash
# Start frontend development server
npm run dev
```

Visit: **http://localhost:5173**

---

## 📁 Project Structure

```
style-up/
├── frontend/
│   ├── components/          # React components
│   ├── lib/                # Utilities & contexts
│   ├── styles/             # CSS styles
│   ├── src/
│   │   └── main.tsx        # Entry point
│   ├── index.html          # HTML template
│   ├── package.json        # Dependencies
│   └── vite.config.ts      # Vite config
│
└── backend/                # PHP Backend
    ├── api/               # API endpoints
    │   └── auth/         # Authentication
    ├── config/           # Configuration
    ├── includes/         # Helper classes
    ├── database/         # SQL schema
    ├── uploads/          # File uploads
    ├── index.php         # API router
    └── .htaccess         # Apache config
```

---

## 🔧 Detailed Setup Instructions

### Frontend Setup

#### 1. Install Dependencies
```bash
npm install
```

This installs:
- React 18.3
- TypeScript 5.7
- Tailwind CSS 4.0
- Vite 6.0
- And all other dependencies

#### 2. Environment Configuration (Optional)
```bash
# Copy environment example
cp .env.example .env

# Edit .env if needed
```

#### 3. Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run type-check   # TypeScript checking
```

### Backend Setup

#### 1. Install XAMPP/WAMP/MAMP

**Windows - XAMPP:**
- Download: https://www.apachefriends.org/
- Install to: `C:\xampp`
- Start Apache and MySQL from control panel

**Mac - MAMP:**
- Download: https://www.mamp.info/
- Install and start servers

**Linux:**
```bash
sudo apt update
sudo apt install apache2 php mysql-server
sudo apt install php-mysql php-mbstring php-xml
```

#### 2. Copy Backend Files

**Windows (XAMPP):**
```bash
xcopy /E /I backend C:\xampp\htdocs\styleup-api
```

**Mac (MAMP):**
```bash
cp -r backend /Applications/MAMP/htdocs/styleup-api
```

**Linux:**
```bash
sudo cp -r backend /var/www/html/styleup-api
sudo chown -R www-data:www-data /var/www/html/styleup-api
```

#### 3. Create Database

**Method 1: Using phpMyAdmin**
1. Open http://localhost/phpmyadmin
2. Click "New" database
3. Name: `styleup_db`
4. Collation: `utf8mb4_unicode_ci`
5. Click "Create"
6. Select the database
7. Click "Import" tab
8. Choose `backend/database/schema.sql`
9. Click "Go"

**Method 2: Using MySQL Command Line**
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE styleup_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Exit MySQL
exit;

# Import schema
mysql -u root -p styleup_db < backend/database/schema.sql
```

#### 4. Configure Database Connection

Edit `backend/config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'styleup_db');
define('DB_USER', 'root');           // Your MySQL username
define('DB_PASS', '');               // Your MySQL password (empty for XAMPP default)
```

#### 5. Create Upload Directories

**Windows:**
```bash
mkdir C:\xampp\htdocs\styleup-api\uploads\products
mkdir C:\xampp\htdocs\styleup-api\uploads\users
mkdir C:\xampp\htdocs\styleup-api\uploads\temp
```

**Mac/Linux:**
```bash
mkdir -p /path/to/styleup-api/uploads/{products,users,temp}
chmod -R 777 /path/to/styleup-api/uploads
```

#### 6. Test Backend Connection

Visit: http://localhost/styleup-api/test-connection.php

Expected response:
```json
{
  "success": true,
  "message": "Database connection successful",
  "data": {
    "database": "styleup_db",
    "host": "localhost",
    "mysql_version": "8.0.x",
    "php_version": "8.x.x",
    "status": "connected"
  }
}
```

---

## 🎮 Running the Application

### Development Mode

1. **Start Backend (XAMPP/WAMP/MAMP)**
   - Open XAMPP Control Panel
   - Start Apache
   - Start MySQL

2. **Start Frontend**
   ```bash
   npm run dev
   ```

3. **Access Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost/styleup-api
   - phpMyAdmin: http://localhost/phpmyadmin

### Default Login Credentials

**Admin:**
```
Email: admin@styleup.com
Password: Admin@123
```

**Admin Shortcut:**
Press `Shift + Ctrl + A` anywhere in the app

---

## 🔍 Troubleshooting

### Issue: "npm: command not found"
**Solution:** Install Node.js from https://nodejs.org/

### Issue: "Port 5173 already in use"
**Solution:**
```bash
npm run dev -- --port 3000
```

### Issue: "Database connection failed"
**Solutions:**
1. Check MySQL is running in XAMPP
2. Verify database name is `styleup_db`
3. Check credentials in `backend/config/database.php`
4. Ensure database was imported correctly

### Issue: "404 Not Found" on API calls
**Solutions:**
1. Check Apache is running
2. Verify backend files are in correct location
3. Check `.htaccess` file exists in backend folder
4. Enable mod_rewrite in Apache:
   - Edit `httpd.conf`
   - Uncomment: `LoadModule rewrite_module modules/mod_rewrite.so`
   - Restart Apache

### Issue: "CORS error"
**Solution:**
Edit `backend/config/cors.php`:
```php
header('Access-Control-Allow-Origin: http://localhost:5173');
```

### Issue: "Permission denied" on uploads
**Solution (Mac/Linux):**
```bash
chmod -R 777 /path/to/styleup-api/uploads
```

---

## 📊 Testing the Setup

### 1. Test Frontend
- Visit http://localhost:5173
- You should see the homepage
- Navigation should work
- No console errors

### 2. Test Backend
- Visit http://localhost/styleup-api
- Should show API welcome message
- Visit http://localhost/styleup-api/test-connection.php
- Should show database connection success

### 3. Test Registration
1. Click "Register" on the website
2. Fill in the form
3. Submit
4. Check phpMyAdmin → `users` table
5. New user should appear

### 4. Test Login
1. Use registered credentials
2. Login should work
3. User profile should load

---

## 🚀 Production Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Upload dist/ folder
```

### Backend (Shared Hosting/VPS)
1. Upload backend files via FTP
2. Import database via cPanel/phpMyAdmin
3. Update database credentials
4. Update CORS settings
5. Enable HTTPS

---

## 📞 Need Help?

### Documentation
- [INSTALLATION.md](./INSTALLATION.md) - Detailed installation guide
- [BACKEND_SETUP.md](./BACKEND_SETUP.md) - Backend API documentation
- [DATABASE_SETUP.md](./DATABASE_SETUP.md) - Database schema details
- [backend/README.md](./backend/README.md) - Backend API reference

### Common Commands
```bash
# Frontend
npm install              # Install dependencies
npm run dev             # Start dev server
npm run build           # Build for production

# Backend (MySQL)
mysql -u root -p        # Access MySQL
SHOW DATABASES;         # List databases
USE styleup_db;         # Select database
SHOW TABLES;            # List tables
```

---

## ✅ Setup Complete!

Your Style Up e-commerce platform is now ready!

**Next Steps:**
1. ✅ Explore the admin dashboard (Shift + Ctrl + A)
2. ✅ Add some products
3. ✅ Test the shopping flow
4. ✅ Customize the design
5. ✅ Deploy to production

**Happy Selling! 🛍️✨**
