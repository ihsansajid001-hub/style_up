# Fix Console Errors - Quick Guide

## The Problem

You're seeing these errors in the browser console:

1. **Categories API Error**: `GET http://localhost/styleup-api/api/categories/get-all.php 500 (Internal Server Error)`
2. **Dashboard Stats Error**: `SyntaxError: Unexpected token '<', "<br /><b>"... is not valid JSON`

## Root Cause

The PHP MySQL driver (PDO MySQL) is not enabled in your XAMPP installation, causing:
- Database connection failures
- PHP errors being output as HTML instead of JSON
- APIs returning 500 errors

## The Fix

### Option 1: Automatic Fix (Recommended)

Run this batch file:
```
FIX_PHP_ERRORS_NOW.bat
```

This will:
1. Locate your php.ini file
2. Enable the MySQL extensions
3. Disable error display
4. Restart Apache

### Option 2: Manual Fix

If the automatic fix doesn't work:

1. **Open php.ini file**
   - Location: `C:\xampp\php\php.ini`
   - Or: `C:\xampp\apache\bin\php.ini`

2. **Find and uncomment these lines** (remove the semicolon):
   ```ini
   ;extension=pdo_mysql
   ;extension=mysqli
   ```
   
   Change to:
   ```ini
   extension=pdo_mysql
   extension=mysqli
   ```

3. **Disable error display** (find and change):
   ```ini
   display_errors = On
   ```
   
   Change to:
   ```ini
   display_errors = Off
   ```

4. **Save the file**

5. **Restart Apache** using XAMPP Control Panel

## Verify the Fix

1. **Check PHP configuration**:
   - Open: `http://localhost/styleup-api/verify-php-config.php`
   - Should show all extensions loaded

2. **Test the APIs**:
   - Categories: `http://localhost/styleup-api/api/categories/get-all.php`
   - Should return JSON, not HTML errors

3. **Refresh your browser**:
   - Clear cache: `Ctrl + Shift + Delete`
   - Hard refresh: `Ctrl + F5`
   - The console errors should be gone

## Still Having Issues?

If errors persist:

1. **Check Apache is running** in XAMPP Control Panel
2. **Check MySQL is running** in XAMPP Control Panel
3. **Verify database exists**: Open phpMyAdmin and check for `style_up_db`
4. **Check error logs**: `C:\xampp\apache\logs\error.log`

## What Each Error Means

### Categories 500 Error
- The API can't connect to the database
- Usually means MySQL driver is not loaded

### Dashboard "Unexpected token" Error
- PHP is outputting HTML error messages
- The frontend expects JSON but gets HTML
- Caused by `display_errors = On` in php.ini

## After the Fix

Once fixed, you should see:
- ✓ Categories load without errors
- ✓ Dashboard stats display correctly
- ✓ No console errors
- ✓ Clean JSON responses from all APIs
