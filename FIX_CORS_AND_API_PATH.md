# Fix CORS and API Path Issues ✅

## Problem
You're getting CORS errors because the backend files are not in the correct location that matches your `.env` configuration.

## Quick Fix (3 Steps)

### Step 1: Copy Backend to Correct Location
**Run this batch file:**
```
COPY_BACKEND_TO_CORRECT_PATH.bat
```

This copies your backend from `backend/` to `C:\xampp\htdocs\styleup-api\`

### Step 2: Test Backend Connection
Open your browser and visit:
```
http://localhost/styleup-api/test-connection.php
```

You should see:
```json
{
  "success": true,
  "message": "Database connection successful"
}
```

### Step 3: Restart Frontend
```bash
cd frontend
npm run dev
```

## What This Fixes

✅ **CORS Errors** - Backend will be accessible at the correct URL  
✅ **API Path** - Frontend `.env` matches backend location  
✅ **All Endpoints** - Categories, Products, Suppliers, etc. will work  

## Your Configuration

**Frontend `.env`:**
```
VITE_API_URL=http://localhost/styleup-api/api
```

**Backend Location:**
```
C:\xampp\htdocs\styleup-api\
```

**API Endpoints:**
```
http://localhost/styleup-api/api/categories/get-all.php
http://localhost/styleup-api/api/admin/products/get-all.php
http://localhost/styleup-api/api/admin/suppliers/get-all.php
etc.
```

## Verify It's Working

1. **Test Categories:**
   ```
   http://localhost/styleup-api/api/categories/get-all.php
   ```
   Should return JSON with categories

2. **Test Admin Login:**
   - Login as admin in your frontend
   - Check browser console - no CORS errors
   - Products, Suppliers, Categories should load

3. **Check Network Tab:**
   - Open DevTools (F12)
   - Go to Network tab
   - Refresh page
   - All API calls should be 200 OK (green)

## Still Having Issues?

### Issue: 404 Not Found
**Solution:** Make sure XAMPP Apache is running
```
1. Open XAMPP Control Panel
2. Start Apache
3. Start MySQL
```

### Issue: Database Connection Failed
**Solution:** Check `C:\xampp\htdocs\styleup-api\config\database.php`
```php
DB_HOST = 'localhost'
DB_NAME = 'styleup_db'
DB_USER = 'root'
DB_PASS = ''
```

### Issue: Still Getting CORS
**Solution:** Clear browser cache
```
1. Press Ctrl+Shift+Delete
2. Clear cached images and files
3. Restart browser
```

## Alternative: Update .env Instead

If you don't want to copy files, you can update your `.env` to point to the current location:

**If backend is at:** `C:\xampp\htdocs\styleup\backend`

**Update frontend/.env:**
```env
VITE_API_URL=http://localhost/styleup/backend/api
```

Then restart frontend:
```bash
cd frontend
npm run dev
```

---

**After running the batch file, your API will be accessible and CORS errors will be gone!** 🎉
