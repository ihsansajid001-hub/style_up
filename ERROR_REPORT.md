# 🔍 STYLE UP - ERROR REPORT & FIXES

## 📋 Common Errors Found

### ❌ Error 1: PHP Not Found
**Symptom:** `bash: php: command not found`

**Cause:** XAMPP not installed or PHP not in system PATH

**Fix:**
1. Install XAMPP from: https://www.apachefriends.org/
2. Or run: `AUTO_SETUP_EVERYTHING.bat`

---

### ❌ Error 2: Backend Not in XAMPP
**Symptom:** API returns 404 errors

**Cause:** Backend files not copied to XAMPP htdocs folder

**Fix:**
```batch
REM Run this command:
xcopy /E /I /Y "backend" "C:\xampp\htdocs\styleup\backend"
```

Or run: `AUTO_SETUP_EVERYTHING.bat`

---

### ❌ Error 3: Database Connection Failed
**Symptom:** "Database connection failed" errors

**Possible Causes:**
- MySQL not running
- Wrong database credentials
- Database doesn't exist

**Fix:**
1. Start MySQL from XAMPP Control Panel
2. Check credentials in `backend/.env`
3. Run: `C:\xampp\php\php.exe backend\install-database.php`

---

### ❌ Error 4: CORS Errors
**Symptom:** "CORS policy" errors in browser console

**Cause:** Missing CORS headers or duplicate headers

**Fix:**
- Backend `.htaccess` already configured
- Make sure Apache `mod_headers` is enabled
- API URL in `frontend/.env` should be: `http://localhost/styleup/backend/api`

---

### ❌ Error 5: API Path Mismatch
**Symptom:** 404 on API calls

**Cause:** Wrong API URL in frontend configuration

**Fix:**
Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost/styleup/backend/api
VITE_USE_REAL_API=true
```

---

### ❌ Error 6: Missing Database Tables
**Symptom:** SQL errors about missing tables

**Fix:**
```batch
C:\xampp\php\php.exe backend\install-database.php
C:\xampp\php\php.exe backend\load-sample-data.php
```

---

### ❌ Error 7: Login Not Working
**Symptom:** Cannot login with credentials

**Fix:**
```batch
REM Reset all passwords:
C:\xampp\php\php.exe backend\reset-admin-password.php
C:\xampp\php\php.exe backend\reset-supplier-password.php
C:\xampp\php\php.exe backend\ensure-admin-exists.php
```

---

### ❌ Error 8: Frontend Not Starting
**Symptom:** `npm run dev` fails

**Fix:**
```batch
cd frontend
npm install
npm run dev
```

---

## 🛠️ Quick Fix Scripts

### Run Error Check
```batch
CHECK_ERRORS.bat
```
This will scan your system and report all issues.

### Auto Fix Everything
```batch
AUTO_SETUP_EVERYTHING.bat
```
This will automatically:
- Copy backend to XAMPP
- Setup database
- Create test accounts
- Verify everything works

### Quick Fix Common Issues
```batch
QUICK_FIX.bat
```
Fast fix for:
- Backend file sync
- Database repair
- Account reset

---

## 📝 Manual Verification Steps

### 1. Check XAMPP Services
```batch
REM Check if Apache is running:
tasklist | findstr httpd.exe

REM Check if MySQL is running:
tasklist | findstr mysqld.exe
```

### 2. Test Database Connection
```batch
C:\xampp\php\php.exe backend\test-connection.php
```

### 3. Test API Endpoint
Open browser: `http://localhost/styleup/backend/api/test-cors.php`

Should return: `{"status":"success","message":"CORS is working"}`

### 4. Check Database Tables
```batch
C:\xampp\php\php.exe backend\check-tables.php
```

---

## 🔐 Default Login Credentials

After running setup scripts:

### Admin
- Email: `admin@styleup.com`
- Password: `admin123`

### Supplier
- Email: `supplier@styleup.com`
- Password: `supplier123`

### Customer
- Email: `customer@styleup.com`
- Password: `customer123`

---

## 📂 File Locations

### Backend Files
- **Development:** `./backend/`
- **Production (XAMPP):** `C:\xampp\htdocs\styleup\backend/`

### Configuration Files
- **Backend Config:** `backend/.env`
- **Frontend Config:** `frontend/.env`
- **Database Config:** `backend/config/database.php`

### API Endpoint
- **URL:** `http://localhost/styleup/backend/api`

---

## 🚀 Complete Setup Workflow

### Step 1: Install XAMPP
Download and install from: https://www.apachefriends.org/

### Step 2: Start Services
Open XAMPP Control Panel and start:
- Apache
- MySQL

### Step 3: Run Auto Setup
```batch
AUTO_SETUP_EVERYTHING.bat
```

### Step 4: Install Frontend Dependencies
```batch
cd frontend
npm install
```

### Step 5: Start Frontend
```batch
npm run dev
```

### Step 6: Access Application
- Frontend: http://localhost:5173
- Admin: Press `Shift + Ctrl + A` on homepage

---

## 🔍 Troubleshooting

### Issue: "Port 80 already in use"
**Solution:** Stop other web servers (IIS, Skype) or change Apache port

### Issue: "Port 3306 already in use"
**Solution:** Stop other MySQL instances

### Issue: "Access denied for user 'root'"
**Solution:** Check MySQL password in `backend/.env`

### Issue: "Cannot find module"
**Solution:** Run `npm install` in frontend folder

### Issue: "Image upload fails"
**Solution:** Check `backend/uploads/` folder permissions

---

## 📞 Need Help?

If errors persist:

1. Run `CHECK_ERRORS.bat` and save output
2. Check browser console (F12) for errors
3. Check Apache error log: `C:\xampp\apache\logs\error.log`
4. Check PHP error log: `C:\xampp\php\logs\php_error_log`

---

## ✅ System Requirements

- Windows 10/11
- XAMPP 8.0+ (includes PHP 8.0+ and MySQL 8.0+)
- Node.js 18+
- npm 9+
- 4GB RAM minimum
- 2GB free disk space

---

*Last Updated: January 31, 2026*
