# CORS Fix - Quick Steps

## What I Fixed

1. **Updated `.htaccess`** files to properly handle CORS headers
2. **Created `backend/api/.htaccess`** to ensure CORS headers at API level
3. **Added OPTIONS request handling** for preflight requests

## Steps to Apply the Fix

### Option 1: Quick Restart (Try This First)

1. Run `RESTART_APACHE_NOW.bat`
2. Test your app at http://localhost:5173

### Option 2: Manual Restart via XAMPP

1. Open XAMPP Control Panel
2. Click "Stop" next to Apache
3. Wait 3 seconds
4. Click "Start" next to Apache
5. Test your app at http://localhost:5173

### Option 3: If Still Not Working

The Apache modules might not be enabled. Check:

1. Open `C:\xampp\apache\conf\httpd.conf`
2. Find these lines and make sure they are **NOT** commented (no # at start):
   ```
   LoadModule headers_module modules/mod_headers.so
   LoadModule rewrite_module modules/mod_rewrite.so
   ```
3. If they were commented, uncomment them and restart Apache
4. Run `RESTART_APACHE_NOW.bat`

## Test the Fix

1. Open your browser console (F12)
2. Navigate to http://localhost:5173
3. Try accessing the Categories page
4. The CORS error should be gone!

## What Changed

### backend/.htaccess
- Reorganized CORS headers to be set first
- Fixed OPTIONS request handling

### backend/api/.htaccess (NEW)
- Added dedicated CORS configuration at API level
- Ensures headers are set for all API endpoints

### Test Files Created
- `backend/test-cors-categories.php` - Simple CORS test
- `TEST_CORS_FIX.bat` - Quick test script

## Still Having Issues?

If CORS errors persist:

1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh the page (Ctrl+F5)
3. Check Apache error logs at `C:\xampp\apache\logs\error.log`
4. Verify the backend URL in `frontend/.env` is correct:
   ```
   VITE_API_URL=http://localhost/styleup-api
   ```
