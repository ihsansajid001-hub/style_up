# Style Up - Installation Guide

Welcome to **Style Up**, a fully responsive, modern e-commerce platform built with React, TypeScript, and Tailwind CSS.

## 📋 Table of Contents
1. [System Requirements](#system-requirements)
2. [Frontend Installation](#frontend-installation)
3. [Backend Setup (PHP & MySQL)](#backend-setup-php--mysql)
4. [Environment Configuration](#environment-configuration)
5. [Running the Application](#running-the-application)
6. [Building for Production](#building-for-production)
7. [Troubleshooting](#troubleshooting)

---

## 🖥️ System Requirements

### Required Software
- **Node.js**: Version 18.0.0 or higher
- **npm**: Version 9.0.0 or higher (comes with Node.js)
- **PHP**: Version 8.0 or higher
- **MySQL**: Version 8.0 or higher
- **Apache/Nginx**: Web server with PHP support
- **Git**: For version control

### Recommended
- **XAMPP** or **WAMP** (for Windows users) - Includes Apache, MySQL, and PHP
- **MAMP** (for Mac users)
- **LAMP** (for Linux users)
- **VS Code** or any modern code editor

---

## 🚀 Frontend Installation

### Step 1: Clone or Download the Project
```bash
# If using Git
git clone <your-repository-url>
cd style-up

# Or extract the downloaded ZIP file
```

### Step 2: Install Dependencies
```bash
# Install all npm packages
npm install

# This will install all dependencies listed in package.json
# Installation may take 2-5 minutes depending on your internet speed
```

### Step 3: Verify Installation
```bash
# Check if all packages are installed correctly
npm list --depth=0

# You should see all dependencies without errors
```

---

## 🗄️ Backend Setup (PHP & MySQL)

### Database Setup

#### Step 1: Start MySQL Server
```bash
# Using XAMPP/WAMP/MAMP - Start MySQL from the control panel
# Or via command line:
mysql.server start  # Mac
sudo service mysql start  # Linux
```

#### Step 2: Create Database
```sql
-- Open MySQL command line or phpMyAdmin
-- Create the main database
CREATE DATABASE styleup_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create database user (recommended for security)
CREATE USER 'styleup_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON styleup_db.* TO 'styleup_user'@'localhost';
FLUSH PRIVILEGES;
```

#### Step 3: Import Database Schema
```bash
# Navigate to your database directory
cd backend/database

# Import the schema file
mysql -u styleup_user -p styleup_db < schema.sql

# Or use phpMyAdmin:
# 1. Open phpMyAdmin in browser (usually http://localhost/phpmyadmin)
# 2. Select 'styleup_db' database
# 3. Click 'Import' tab
# 4. Choose schema.sql file
# 5. Click 'Go'
```

### PHP Backend Setup

#### Step 1: Configure PHP
```bash
# Copy the backend files to your web server directory
# For XAMPP: C:/xampp/htdocs/styleup-api
# For WAMP: C:/wamp64/www/styleup-api
# For MAMP: /Applications/MAMP/htdocs/styleup-api
# For Linux: /var/www/html/styleup-api

cp -r backend/* /path/to/your/webserver/styleup-api/
```

#### Step 2: Configure Database Connection
```php
// Edit backend/config/database.php
<?php
define('DB_HOST', 'localhost');
define('DB_NAME', 'styleup_db');
define('DB_USER', 'styleup_user');
define('DB_PASS', 'your_secure_password');
define('DB_CHARSET', 'utf8mb4');
```

#### Step 3: Set Permissions (Linux/Mac)
```bash
# Set proper permissions for uploads directory
chmod -R 755 /path/to/styleup-api
chmod -R 777 /path/to/styleup-api/uploads
```

#### Step 4: Test Backend Connection
```bash
# Visit in browser:
http://localhost/styleup-api/test-connection.php

# You should see: "Database connection successful!"
```

---

## ⚙️ Environment Configuration

### Step 1: Create Environment File
```bash
# Create .env file in the root directory
cp .env.example .env
```

### Step 2: Configure Environment Variables
Edit `.env` file with your settings:

```env
# Application
VITE_APP_NAME="Style Up"
VITE_APP_URL=http://localhost:5173

# API Configuration
VITE_API_URL=http://localhost/styleup-api
VITE_API_TIMEOUT=30000

# Database (for reference - actual config in PHP)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=styleup_db
DB_USER=styleup_user
DB_PASSWORD=your_secure_password

# Upload Configuration
VITE_UPLOAD_MAX_SIZE=5242880
VITE_UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/gif,image/webp

# Session Configuration
VITE_SESSION_LIFETIME=7200
VITE_SESSION_NAME=styleup_session

# Admin Configuration
VITE_ADMIN_EMAIL=admin@styleup.com
VITE_ADMIN_SHORTCUT_ENABLED=true

# Payment Gateway (Future Integration)
VITE_PAYMENT_GATEWAY_KEY=your_payment_key
VITE_PAYMENT_GATEWAY_SECRET=your_payment_secret

# Email Configuration (Future Integration)
VITE_SMTP_HOST=smtp.gmail.com
VITE_SMTP_PORT=587
VITE_SMTP_USER=your_email@gmail.com
VITE_SMTP_PASS=your_app_password
VITE_SMTP_FROM=noreply@styleup.com

# Social Media Links (Optional)
VITE_FACEBOOK_URL=https://facebook.com/styleup
VITE_INSTAGRAM_URL=https://instagram.com/styleup
VITE_TWITTER_URL=https://twitter.com/styleup
```

---

## 🏃 Running the Application

### Development Mode

#### Start Frontend (React + Vite)
```bash
# In the project root directory
npm run dev

# The application will start on:
# http://localhost:5173
```

#### Start Backend (PHP Server)
```bash
# If using built-in PHP server (for testing only)
cd backend
php -S localhost:8000

# For production, use Apache/Nginx
# Backend will be available at:
# http://localhost/styleup-api (XAMPP/WAMP/MAMP)
# or http://localhost:8000 (built-in PHP server)
```

#### Access the Application
1. **Frontend**: Open browser to `http://localhost:5173`
2. **Admin Portal**: Press `Shift + Ctrl + A` or visit login page
3. **API Endpoint**: `http://localhost/styleup-api`

### Default Credentials

#### Admin Account
```
Email: admin@styleup.com
Password: Admin@123
```

#### Test User Account
```
Email: user@styleup.com
Password: User@123
```

#### Test Supplier Account
```
Email: supplier@styleup.com
Password: Supplier@123
```

---

## 📦 Building for Production

### Frontend Build

#### Step 1: Build React Application
```bash
# Create optimized production build
npm run build

# Output will be in /dist directory
```

#### Step 2: Preview Production Build
```bash
# Test production build locally
npm run preview

# Will start on http://localhost:4173
```

### Deployment

#### Option 1: Deploy to Web Server
```bash
# Copy dist folder contents to your web server
cp -r dist/* /var/www/html/styleup/

# Configure your web server (Apache/Nginx)
```

#### Option 2: Deploy Backend
```bash
# Copy PHP backend files
cp -r backend/* /var/www/html/styleup-api/

# Set proper permissions
chmod -R 755 /var/www/html/styleup-api
chmod -R 777 /var/www/html/styleup-api/uploads
```

#### Apache Configuration (.htaccess)
```apache
# For frontend (React Router)
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# Security headers
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "SAMEORIGIN"
Header set X-XSS-Protection "1; mode=block"
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name styleup.com;
    root /var/www/html/styleup;
    index index.html;

    # Frontend routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost/styleup-api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

---

## 🔧 Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# If port 5173 is in use
npm run dev -- --port 3000

# Or kill the process using the port
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5173 | xargs kill -9
```

#### Dependencies Installation Failed
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

#### Database Connection Failed
```bash
# Check MySQL is running
sudo service mysql status  # Linux
mysql.server status  # Mac

# Verify credentials in database.php
# Check firewall settings
# Ensure MySQL port 3306 is open
```

#### PHP Backend Not Working
```bash
# Check PHP version
php -v  # Should be 8.0+

# Check Apache/PHP is running
# Windows: Check XAMPP control panel
# Mac: Check MAMP control panel
# Linux: sudo service apache2 status

# Check PHP error logs
tail -f /var/log/apache2/error.log  # Linux
# Or check XAMPP/WAMP/MAMP error logs
```

#### CORS Issues
```php
// Add to backend/config/cors.php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
```

#### Upload Errors
```bash
# Check upload directory permissions
chmod -R 777 backend/uploads

# Check PHP upload limits in php.ini
upload_max_filesize = 10M
post_max_size = 10M
max_execution_time = 300
```

---

## 📚 Additional Resources

### Project Structure
```
style-up/
├── components/          # React components
│   ├── admin/          # Admin dashboard components
│   ├── supplier/       # Supplier dashboard components
│   └── ui/             # Reusable UI components
├── lib/                # Utilities and contexts
├── styles/             # Global CSS styles
├── backend/            # PHP backend (separate)
│   ├── api/           # API endpoints
│   ├── config/        # Configuration files
│   ├── database/      # Database schema
│   └── uploads/       # File uploads
├── public/            # Static assets
└── dist/              # Production build (generated)
```

### Useful Commands
```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run ESLint
npm run type-check       # TypeScript type checking

# Database
mysql -u root -p         # Access MySQL CLI
mysqldump styleup_db > backup.sql  # Backup database
mysql styleup_db < backup.sql      # Restore database

# PHP
php -v                   # Check PHP version
php -m                   # List PHP modules
php -S localhost:8000    # Start PHP dev server
```

### Need Help?
- Check the [Guidelines](./guidelines/Guidelines.md) for development standards
- Review [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed database schema
- Contact support: support@styleup.com

---

## 🎉 Installation Complete!

Your Style Up e-commerce platform is now ready to use!

**Next Steps:**
1. ✅ Login as admin and explore the dashboard
2. ✅ Create test products and categories
3. ✅ Test the complete shopping flow
4. ✅ Customize design and branding
5. ✅ Configure payment gateway
6. ✅ Set up email notifications
7. ✅ Deploy to production server

**Happy Selling! 🛍️✨**

---

*Last Updated: January 27, 2026*
*Version: 1.0.0*
