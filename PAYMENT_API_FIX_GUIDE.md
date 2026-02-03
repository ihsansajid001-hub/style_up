# Payment API Error Fix

## Problem
The payment methods API is returning HTML errors instead of JSON because the MySQL PDO driver is not enabled in PHP.

Error: `could not find driver`

## Solution

### Quick Fix (Recommended)

1. **Run the fix script:**
   ```
   FIX_PAYMENT_API_ERROR.bat
   ```

2. **Follow the instructions to enable MySQL extensions**

### Manual Fix

1. **Find your php.ini file:**
   - Open XAMPP Control Panel
   - Click "Config" next to Apache
   - Select "php.ini"

2. **Enable MySQL extensions:**
   Find these lines (around line 900-950):
   ```ini
   ;extension=pdo_mysql
   ;extension=mysqli
   ```

   Remove the semicolons:
   ```ini
   extension=pdo_mysql
   extension=mysqli
   ```

3. **Save the file**

4. **Restart Apache:**
   - Open XAMPP Control Panel
   - Click "Stop" for Apache
   - Wait 2 seconds
   - Click "Start" for Apache

5. **Test the payment API:**
   - Refresh your checkout page
   - The payment methods should now load without errors

## Verification

After restarting Apache, you should see:
- No console errors about "Unexpected token '<'"
- Payment methods loading successfully on checkout page
- No PHP errors in the browser network tab

## Why This Happened

PHP extensions need to be explicitly enabled in the php.ini configuration file. The `pdo_mysql` extension is required for the Database class to connect to MySQL.
