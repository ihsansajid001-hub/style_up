# Style Up - Backend API

PHP & MySQL backend for the Style Up e-commerce platform.

## 📁 Directory Structure

```
backend/
├── api/                    # API endpoints
│   └── auth/              # Authentication endpoints
│       ├── login.php
│       ├── register.php
│       ├── logout.php
│       └── verify-token.php
├── config/                # Configuration files
│   ├── database.php       # Database connection
│   ├── cors.php          # CORS headers
│   └── constants.php     # App constants
├── includes/             # Helper classes
│   ├── Auth.class.php    # Authentication handler
│   ├── Response.class.php # API response handler
│   ├── Validator.class.php # Input validation
│   └── Database.class.php # Database wrapper
├── database/             # Database files
│   └── schema.sql        # Database schema
├── uploads/              # File uploads (create manually)
│   ├── products/
│   ├── users/
│   └── temp/
├── .htaccess            # Apache configuration
├── index.php            # API router
├── test-connection.php  # Database test
└── README.md           # This file
```

## 🚀 Quick Setup

### 1. Prerequisites
- PHP 8.0 or higher
- MySQL 8.0 or higher
- Apache/Nginx with mod_rewrite enabled
- XAMPP/WAMP/MAMP (recommended for local development)

### 2. Installation Steps

#### A. Copy Backend Files
```bash
# For XAMPP (Windows)
copy backend/* C:\xampp\htdocs\styleup-api\

# For XAMPP (Mac/Linux)
cp -r backend/* /Applications/XAMPP/htdocs/styleup-api/

# For WAMP
copy backend/* C:\wamp64\www\styleup-api\
```

#### B. Create Database
```bash
# Open MySQL command line or phpMyAdmin
mysql -u root -p

# Run the schema file
source /path/to/backend/database/schema.sql

# Or import via phpMyAdmin:
# 1. Open http://localhost/phpmyadmin
# 2. Create database 'styleup_db'
# 3. Import backend/database/schema.sql
```

#### C. Configure Database Connection
Edit `backend/config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'styleup_db');
define('DB_USER', 'root');        // Your MySQL username
define('DB_PASS', '');            // Your MySQL password
```

#### D. Set Permissions (Mac/Linux only)
```bash
chmod -R 755 /path/to/styleup-api
chmod -R 777 /path/to/styleup-api/uploads
```

#### E. Create Upload Directories
```bash
mkdir -p backend/uploads/products
mkdir -p backend/uploads/users
mkdir -p backend/uploads/temp
```

### 3. Test Connection
Visit: `http://localhost/styleup-api/test-connection.php`

You should see:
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

## 🔌 API Endpoints

### Base URL
```
http://localhost/styleup-api
```

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "role": "USER"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Verify Token
```http
POST /api/auth/verify-token
Authorization: Bearer {token}

OR

{
  "token": "your_jwt_token_here"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ CORS protection
- ✅ SQL injection prevention (PDO prepared statements)
- ✅ XSS protection
- ✅ Input validation
- ✅ Secure headers (.htaccess)

## 🛠️ Configuration

### Update CORS Origin
Edit `backend/config/cors.php`:
```php
header('Access-Control-Allow-Origin: http://localhost:5173'); // Your frontend URL
```

### Update JWT Secret
Edit `backend/config/constants.php`:
```php
define('JWT_SECRET_KEY', 'your_super_secret_key_here');
```

### Update Upload Settings
Edit `backend/config/constants.php`:
```php
define('MAX_FILE_SIZE', 5242880); // 5MB
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
```

## 📝 Default Credentials

### Admin Account
```
Email: admin@styleup.com
Password: Admin@123
```

## 🐛 Troubleshooting

### Issue: "Database connection failed"
**Solution:**
1. Check MySQL is running
2. Verify database credentials in `config/database.php`
3. Ensure database `styleup_db` exists
4. Check MySQL user has proper permissions

### Issue: "404 Not Found" on API calls
**Solution:**
1. Ensure mod_rewrite is enabled in Apache
2. Check `.htaccess` file exists in backend root
3. Verify RewriteBase in `.htaccess` matches your directory

### Issue: "CORS error"
**Solution:**
1. Update `config/cors.php` with your frontend URL
2. Ensure Apache mod_headers is enabled
3. Clear browser cache

### Issue: "Permission denied" on uploads
**Solution:**
```bash
chmod -R 777 /path/to/styleup-api/uploads
```

## 📚 Adding New Endpoints

### Example: Create Product Endpoint

1. Create file: `backend/api/products/create.php`
```php
<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Your logic here
    
    Response::success($data, 'Product created successfully');
} catch (Exception $e) {
    Response::serverError('Failed to create product');
}
?>
```

2. Access via: `POST http://localhost/styleup-api/api/products/create`

## 🔄 Database Migrations

To reset database:
```bash
mysql -u root -p styleup_db < backend/database/schema.sql
```

## 📊 Monitoring

### Check PHP Error Logs
```bash
# XAMPP
tail -f C:\xampp\apache\logs\error.log

# Mac/Linux
tail -f /var/log/apache2/error.log
```

### Enable PHP Error Display (Development Only)
Edit `php.ini`:
```ini
display_errors = On
error_reporting = E_ALL
```

## 🚀 Production Deployment

1. **Change database credentials**
2. **Update JWT secret key**
3. **Disable error display**
4. **Enable HTTPS**
5. **Update CORS to production domain**
6. **Set proper file permissions**
7. **Enable PHP opcache**

## 📞 Support

For issues or questions:
- Check INSTALLATION.md
- Check BACKEND_SETUP.md
- Review error logs

---

**Backend API Ready! 🎉**
