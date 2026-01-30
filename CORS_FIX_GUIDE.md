# CORS Error Fix Guide

## The Problem
You're seeing: `Access to fetch at 'http://localhost/styleup-api/api/admin/categories/get-all.php' from origin 'http://localhost:5173' has been blocked by CORS policy`

## Quick Fix (Run This First)

```bash
FIX_CORS_COMPLETE.bat
```

This will:
1. Copy the updated backend to XAMPP
2. Restart Apache
3. Test CORS

## What Was Fixed

### 1. Updated `.htaccess`
- Reordered headers to ensure CORS headers are set first
- Added `Accept` to allowed headers
- Improved OPTIONS request handling

### 2. Updated `cors.php`
- More aggressive header setting
- Added `Origin` to allowed headers
- Better preflight handling

### 3. Created Test Script
- `test-cors-simple.php` - Simple CORS test endpoint

## Manual Steps (If Batch File Doesn't Work)

### Step 1: Copy Backend
```bash
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup-api"
```

### Step 2: Restart Apache
1. Open XAMPP Control Panel
2. Stop Apache
3. Start Apache

### Step 3: Test CORS
Open in browser: http://localhost/styleup-api/test-cors-simple.php

Should see: `{"success":true,"message":"CORS is working!"}`

### Step 4: Test Your App
1. Go to http://localhost:5173
2. Hard refresh (Ctrl+Shift+R)
3. Try accessing categories

## Still Not Working?

### Check Apache Configuration

1. Open `C:\xampp\apache\conf\httpd.conf`

2. Find and uncomment (remove #):
```apache
LoadModule headers_module modules/mod_headers.so
LoadModule rewrite_module modules/mod_rewrite.so
```

3. Find `<Directory "C:/xampp/htdocs">` and ensure:
```apache
AllowOverride All
```

4. Restart Apache

### Check Error Logs
```
C:\xampp\apache\logs\error.log
```

### Verify Backend Location
The backend MUST be at: `C:\xampp\htdocs\styleup-api`

### Test Individual Endpoint
Open browser console and run:
```javascript
fetch('http://localhost/styleup-api/test-cors-simple.php')
  .then(r => r.json())
  .then(d => console.log(d))
  .catch(e => console.error(e))
```

## Common Issues

### Issue: "net::ERR_FAILED"
- Apache is not running
- Backend not at correct path
- PHP error in the script

### Issue: "No 'Access-Control-Allow-Origin' header"
- mod_headers not enabled
- .htaccess not being read
- Headers not being set in PHP

### Issue: "Preflight request doesn't pass"
- OPTIONS method not handled
- Missing headers in preflight response

## Diagnostic Tools

Run these to diagnose:
```bash
DIAGNOSE_CORS_ISSUE.bat
```

## Success Indicators

✅ Test page shows "CORS is working!"
✅ No CORS errors in browser console
✅ Categories load in admin panel
✅ Network tab shows 200 OK responses

## Need More Help?

1. Check Apache error log
2. Check browser console (F12)
3. Check Network tab for actual response headers
4. Verify PHP version (should be 7.4+)
