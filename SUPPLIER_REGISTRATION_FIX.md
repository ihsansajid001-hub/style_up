# 🔧 Supplier Registration Fix

## The Problem
When trying to register a new supplier, you get this error:
```
SyntaxError: Unexpected token '<', "<br /><b>"... is not valid JSON
```

## Root Cause
PHP is outputting HTML error messages instead of JSON because the **MySQL PDO driver is not enabled** in PHP.

The error from PHP is:
```
could not find driver
```

## The Fix

### Option 1: Automatic Fix (Recommended)
Run this batch file:
```batch
AUTO_FIX_PHP_MYSQL.bat
```

This will:
1. Backup your php.ini
2. Enable pdo_mysql and mysqli extensions
3. Prompt you to restart Apache
4. Test the connection

### Option 2: Manual Fix

1. **Open XAMPP php.ini**
   - Location: `C:\xampp\php\php.ini`
   - Or open from XAMPP Control Panel → Apache → Config → php.ini

2. **Find these lines** (around line 900-950):
   ```ini
   ;extension=pdo_mysql
   ;extension=mysqli
   ```

3. **Remove the semicolons** to uncomment them:
   ```ini
   extension=pdo_mysql
   extension=mysqli
   ```

4. **Save the file**

5. **Restart Apache**
   - Open XAMPP Control Panel
   - Click "Stop" on Apache
   - Wait 2 seconds
   - Click "Start" on Apache

6. **Test the fix**
   ```batch
   php stup\backend\test-supplier-registration.php
   ```

## Verify It's Fixed

After restarting Apache, try registering a supplier again:
1. Go to: http://localhost:5173/register
2. Select "Supplier" account type
3. Fill in the form
4. Click "Create Supplier Account"

You should now see:
- ✅ Registration successful
- Redirect to supplier dashboard

## Other Errors in Console

The other errors you see are not critical:
- `ERR_BLOCKED_BY_CLIENT` - Ad blocker blocking logo images (harmless)
- `categories/get-all.php 500` - This will be fixed once MySQL driver is enabled
- `ERR_INVALID_URL` - Invalid base64 image (harmless)

## Still Having Issues?

If you still get errors after the fix:

1. **Check Apache is using XAMPP PHP:**
   ```batch
   C:\xampp\php\php.exe -v
   ```

2. **Verify MySQL extensions are loaded:**
   ```batch
   C:\xampp\php\php.exe -m | findstr -i mysql
   ```
   
   You should see:
   - mysqli
   - mysqlnd
   - pdo_mysql

3. **Check Apache error log:**
   - Location: `C:\xampp\apache\logs\error.log`
   - Look for the latest errors

## Quick Test Command

```batch
C:\xampp\php\php.exe stup\backend\test-supplier-registration.php
```

If you see "✅ Registration successful!" then it's working!
