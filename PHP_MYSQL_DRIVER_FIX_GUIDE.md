# 🔧 PHP MySQL Driver Fix Guide

## Problem
Your PHP installation has PDO loaded but the MySQL driver is NOT enabled. This prevents the application from connecting to the database.

## Current Status
- ✅ PHP Version: 8.5.2
- ✅ PDO Extension: Loaded
- ❌ PDO MySQL Driver: **NOT LOADED**
- ❌ MySQLi Extension: **NOT LOADED**

## Solution

### Method 1: Using XAMPP Control Panel (Recommended)

1. **Open XAMPP Control Panel**

2. **Stop Apache** (if running)

3. **Click "Config" button** next to Apache

4. **Select "PHP (php.ini)"** from the dropdown

5. **Find these lines** (usually around line 900-950):
   ```ini
   ;extension=pdo_mysql
   ;extension=mysqli
   ```

6. **Remove the semicolon** to enable them:
   ```ini
   extension=pdo_mysql
   extension=mysqli
   ```

7. **Save the file** (Ctrl+S)

8. **Start Apache** again in XAMPP

9. **Verify the fix** by running:
   ```bash
   FIX_PHP_MYSQL_DRIVER.bat
   ```

### Method 2: Manual php.ini Edit

1. **Find your php.ini file location**:
   - Usually: `C:\xampp\php\php.ini`
   - Or run: `php --ini` in command prompt

2. **Open php.ini** in a text editor (as Administrator)

3. **Search for** (Ctrl+F): `extension=pdo_mysql`

4. **Enable these extensions** by removing the semicolon:
   ```ini
   extension=pdo_mysql
   extension=mysqli
   ```

5. **Save and close** the file

6. **Restart Apache** in XAMPP Control Panel

## Verification

After making the changes, run this command to verify:

```bash
php backend/check-php-extensions.php
```

You should see:
```
PDO Available: YES
PDO MySQL Available: YES
MySQLi Available: YES
```

## Then Run System Verification

Once the MySQL driver is enabled, run the complete system check:

```bash
php backend/complete-system-verification.php
```

Or open in browser:
```
http://localhost/styleup/backend/complete-system-verification.php
```

## Why This Happened

PHP 8.5+ doesn't enable MySQL extensions by default for security reasons. You need to explicitly enable them in the configuration file.

## Need Help?

If you still see errors after following these steps:
1. Make sure you edited the correct php.ini file (XAMPP uses its own)
2. Make sure Apache was fully restarted
3. Check XAMPP Apache error logs for any issues
