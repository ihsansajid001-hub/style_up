# Style Up - Deployment Guide

This guide covers deploying the Style Up e-commerce platform to production environments.

## 📋 Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Frontend Deployment](#frontend-deployment)
3. [Backend Deployment](#backend-deployment)
4. [Database Deployment](#database-deployment)
5. [SSL/HTTPS Setup](#sslhttps-setup)
6. [Performance Optimization](#performance-optimization)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## ✅ Pre-Deployment Checklist

### Security
- [ ] Change all default passwords
- [ ] Update JWT secret key
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Set secure cookie flags
- [ ] Disable debug mode
- [ ] Remove test/demo accounts
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Configure CSP headers

### Configuration
- [ ] Update `.env` with production values
- [ ] Set correct API endpoints
- [ ] Configure database connection
- [ ] Set up payment gateway keys
- [ ] Configure email SMTP settings
- [ ] Update social media links
- [ ] Set correct domain URLs

### Testing
- [ ] Test all user flows
- [ ] Verify payment processing
- [ ] Test email notifications
- [ ] Check mobile responsiveness
- [ ] Validate all forms
- [ ] Test file uploads
- [ ] Verify security measures
- [ ] Load testing
- [ ] Cross-browser testing

### Backup
- [ ] Backup current database
- [ ] Export configuration files
- [ ] Document deployment process
- [ ] Create rollback plan

---

## 🌐 Frontend Deployment

### Option 1: Traditional Web Server (Apache/Nginx)

#### Build the Application
```bash
# Create production build
npm run build

# Output will be in /dist directory
```

#### Apache Configuration

1. **Upload Files**
```bash
# Copy dist contents to web root
scp -r dist/* user@server:/var/www/html/styleup/
```

2. **Create .htaccess**
```apache
# /var/www/html/styleup/.htaccess

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  
  # Force HTTPS
  RewriteCond %{HTTPS} off
  RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
  
  # Handle React Router
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME} !-l
  RewriteRule . /index.html [L]
</IfModule>

# Security headers
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Frame-Options "SAMEORIGIN"
  Header set X-XSS-Protection "1; mode=block"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set Permissions-Policy "geolocation=(), microphone=(), camera=()"
  
  # Cache static assets
  <FilesMatch "\.(jpg|jpeg|png|gif|svg|webp|ico|css|js|woff|woff2|ttf|eot)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  
  # Don't cache HTML
  <FilesMatch "\.(html)$">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
    Header set Pragma "no-cache"
    Header set Expires "0"
  </FilesMatch>
</IfModule>

# Compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>

# Disable directory listing
Options -Indexes
```

#### Nginx Configuration

```nginx
# /etc/nginx/sites-available/styleup

server {
    listen 80;
    listen [::]:80;
    server_name styleup.com www.styleup.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name styleup.com www.styleup.com;
    
    root /var/www/html/styleup;
    index index.html;
    
    # SSL certificates (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/styleup.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/styleup.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
    gzip_min_length 1000;
    
    # React Router
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API proxy
    location /api {
        proxy_pass http://localhost/styleup-api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|svg|webp|ico|css|js|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # Don't cache HTML
    location ~* \.html$ {
        expires -1;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
}
```

### Option 2: Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

**vercel.json**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "https://api.styleup.com/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

### Option 3: Netlify Deployment

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod
```

**netlify.toml**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/api/*"
  to = "https://api.styleup.com/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"

[[headers]]
  for = "/*.js"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*.css"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

---

## 🔧 Backend Deployment

### PHP Backend Setup

#### 1. Server Requirements
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install PHP 8.0+
sudo apt install php8.1 php8.1-fpm php8.1-mysql php8.1-mbstring php8.1-xml php8.1-curl php8.1-zip php8.1-gd

# Install MySQL
sudo apt install mysql-server

# Install Apache or Nginx
sudo apt install apache2
# or
sudo apt install nginx
```

#### 2. Deploy Backend Files
```bash
# Create directory
sudo mkdir -p /var/www/styleup-api

# Copy files
scp -r backend/* user@server:/var/www/styleup-api/

# Set permissions
sudo chown -R www-data:www-data /var/www/styleup-api
sudo chmod -R 755 /var/www/styleup-api
sudo chmod -R 777 /var/www/styleup-api/uploads
```

#### 3. Configure Apache for API

```apache
# /etc/apache2/sites-available/styleup-api.conf

<VirtualHost *:80>
    ServerName api.styleup.com
    DocumentRoot /var/www/styleup-api
    
    <Directory /var/www/styleup-api>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    ErrorLog ${APACHE_LOG_DIR}/styleup-api-error.log
    CustomLog ${APACHE_LOG_DIR}/styleup-api-access.log combined
</VirtualHost>
```

Enable site:
```bash
sudo a2ensite styleup-api
sudo a2enmod rewrite
sudo systemctl restart apache2
```

#### 4. Configure Nginx for API

```nginx
# /etc/nginx/sites-available/styleup-api

server {
    listen 80;
    server_name api.styleup.com;
    root /var/www/styleup-api;
    index index.php;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
    
    location ~ /\.ht {
        deny all;
    }
    
    location /uploads {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/styleup-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🗄️ Database Deployment

### MySQL Production Setup

#### 1. Secure MySQL Installation
```bash
sudo mysql_secure_installation
```

#### 2. Create Production Database
```sql
-- Login to MySQL
sudo mysql -u root -p

-- Create database
CREATE DATABASE styleup_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user with strong password
CREATE USER 'styleup_prod'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD_HERE';

-- Grant privileges
GRANT ALL PRIVILEGES ON styleup_prod.* TO 'styleup_prod'@'localhost';
FLUSH PRIVILEGES;

-- Exit
EXIT;
```

#### 3. Import Database Schema
```bash
# Import schema
mysql -u styleup_prod -p styleup_prod < backend/database/schema.sql

# Import seed data (optional)
mysql -u styleup_prod -p styleup_prod < backend/database/seed.sql
```

#### 4. Configure Database Connection
```php
// backend/config/database.php
<?php
define('DB_HOST', 'localhost');
define('DB_NAME', 'styleup_prod');
define('DB_USER', 'styleup_prod');
define('DB_PASS', 'YOUR_STRONG_PASSWORD');
define('DB_CHARSET', 'utf8mb4');
```

#### 5. MySQL Performance Tuning
```sql
-- /etc/mysql/mysql.conf.d/mysqld.cnf

[mysqld]
max_connections = 200
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
query_cache_size = 64M
query_cache_type = 1
```

---

## 🔒 SSL/HTTPS Setup

### Let's Encrypt (Free SSL)

#### Install Certbot
```bash
sudo apt install certbot python3-certbot-apache
# or for Nginx
sudo apt install certbot python3-certbot-nginx
```

#### Generate Certificates
```bash
# For Apache
sudo certbot --apache -d styleup.com -d www.styleup.com -d api.styleup.com

# For Nginx
sudo certbot --nginx -d styleup.com -d www.styleup.com -d api.styleup.com
```

#### Auto-Renewal
```bash
# Test renewal
sudo certbot renew --dry-run

# Cron job for auto-renewal (already set up by certbot)
sudo crontab -e
# Add: 0 0 * * * certbot renew --quiet
```

---

## ⚡ Performance Optimization

### Frontend Optimization

#### 1. Enable Compression
Already configured in `.htaccess` and `nginx.conf` above

#### 2. CDN Setup (Optional)
```javascript
// vite.config.ts
export default defineConfig({
  base: 'https://cdn.styleup.com/',
  // ... other config
});
```

#### 3. Image Optimization
```bash
# Install image optimization tools
npm install -D vite-plugin-imagemin
```

### Backend Optimization

#### 1. Enable OPcache
```ini
# /etc/php/8.1/fpm/php.ini

opcache.enable=1
opcache.memory_consumption=256
opcache.max_accelerated_files=20000
opcache.validate_timestamps=0
opcache.revalidate_freq=0
```

#### 2. PHP-FPM Tuning
```ini
# /etc/php/8.1/fpm/pool.d/www.conf

pm = dynamic
pm.max_children = 50
pm.start_servers = 10
pm.min_spare_servers = 5
pm.max_spare_servers = 20
```

### Database Optimization

```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_users_email ON users(email);

-- Analyze and optimize tables
ANALYZE TABLE products, orders, users;
OPTIMIZE TABLE products, orders, users;
```

---

## 📊 Monitoring & Maintenance

### Logging

#### Application Logs
```php
// backend/includes/Logger.class.php
error_log($message, 3, '/var/log/styleup/app.log');
```

#### Server Logs
```bash
# Apache logs
tail -f /var/log/apache2/styleup-error.log

# Nginx logs
tail -f /var/log/nginx/error.log

# PHP-FPM logs
tail -f /var/log/php8.1-fpm.log
```

### Monitoring Tools

1. **Server Monitoring**: Use tools like New Relic, Datadog, or Prometheus
2. **Application Monitoring**: Google Analytics, Sentry for error tracking
3. **Uptime Monitoring**: UptimeRobot, Pingdom

### Backup Strategy

#### Database Backup
```bash
#!/bin/bash
# /usr/local/bin/backup-styleup-db.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/styleup"
DB_NAME="styleup_prod"
DB_USER="styleup_prod"
DB_PASS="YOUR_PASSWORD"

mkdir -p $BACKUP_DIR

mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/styleup_$DATE.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -type f -mtime +30 -delete
```

Add to crontab:
```bash
0 2 * * * /usr/local/bin/backup-styleup-db.sh
```

#### File Backup
```bash
#!/bin/bash
# Backup uploads directory
tar -czf /backups/uploads_$(date +%Y%m%d).tar.gz /var/www/styleup-api/uploads
```

---

## 🚀 Deployment Checklist

### Pre-Launch
- [ ] All tests passing
- [ ] SSL certificates installed
- [ ] Database backed up
- [ ] Environment variables set
- [ ] Payment gateway in production mode
- [ ] Email sending working
- [ ] All APIs responding correctly

### Post-Launch
- [ ] Monitor error logs
- [ ] Check server performance
- [ ] Verify all features working
- [ ] Test payment processing
- [ ] Monitor uptime
- [ ] Check mobile responsiveness
- [ ] Verify SSL certificate

---

## 🆘 Troubleshooting

### Common Issues

**500 Internal Server Error**
```bash
# Check Apache/Nginx logs
tail -f /var/log/apache2/error.log

# Check PHP error logs
tail -f /var/log/php8.1-fpm.log

# Verify file permissions
ls -la /var/www/styleup-api
```

**Database Connection Failed**
```bash
# Test MySQL connection
mysql -u styleup_prod -p

# Check MySQL status
sudo systemctl status mysql

# Review database config
cat backend/config/database.php
```

**High Server Load**
```bash
# Check processes
top

# Check Apache/Nginx processes
ps aux | grep apache2

# Restart services
sudo systemctl restart apache2
sudo systemctl restart mysql
```

---

**Deployment Complete! Your Style Up platform is now live! 🎉**
