# 🎯 START HERE - Style Up Setup

## ⚠️ IMPORTANT: You Need to Install Node.js First!

Your system **does not have Node.js installed**. This is required to run the application.

---

## 📥 Step 1: Install Node.js (5 minutes)

### Download & Install:
1. Go to: **https://nodejs.org/**
2. Download the **LTS version** (recommended)
3. Run the installer
4. Follow the installation wizard (use default settings)
5. Restart your computer (or at least your terminal)

### Verify Installation:
Open Command Prompt or PowerShell and type:
```bash
node --version
npm --version
```

You should see version numbers like:
```
v18.x.x
9.x.x
```

---

## 🚀 Step 2: Install Project Dependencies

Once Node.js is installed, navigate to the frontend folder and install dependencies:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install
```

This will install all required packages (takes 2-5 minutes).

---

## 🗄️ Step 3: Setup Backend (PHP + MySQL)

### Option A: Using XAMPP (Easiest)

1. **Download XAMPP:**
   - Visit: https://www.apachefriends.org/
   - Download for Windows
   - Install it

2. **Start Services:**
   - Open XAMPP Control Panel
   - Click "Start" for Apache
   - Click "Start" for MySQL

3. **Copy Backend Files:**
   ```bash
   xcopy /E /I backend C:\xampp\htdocs\styleup-api
   ```

4. **Create Database:**
   - Open browser: http://localhost/phpmyadmin
   - Click "New" database
   - Name: `styleup_db`
   - Click "Import" tab
   - Choose file: `backend/database/schema.sql`
   - Click "Go"

5. **Test Backend:**
   - Visit: http://localhost/styleup-api/test-connection.php
   - Should show: "Database connection successful"

---

## ▶️ Step 4: Run the Application

```bash
# Navigate to frontend folder
cd frontend

# Run the development server
npm run dev
```

The app will open at: **http://localhost:5173**

---

## 🎮 Quick Test

1. **Homepage loads** ✅
2. **Click "Register"** → Create account
3. **Login** with your account
4. **Browse products**
5. **Press Shift + Ctrl + A** → Admin login
   - Email: `admin@styleup.com`
   - Password: `Admin@123`

---

## 📁 What Was Created

### ✅ Frontend Files (React + TypeScript)
- `index.html` - Main HTML file
- `src/main.tsx` - React entry point
- `tailwind.config.js` - Tailwind CSS config
- `.env.example` - Environment variables template

### ✅ Backend Files (PHP + MySQL)
- `backend/` - Complete PHP backend
  - `api/auth/` - Authentication endpoints
  - `config/` - Database & CORS configuration
  - `includes/` - Helper classes
  - `database/schema.sql` - Database structure
  - `test-connection.php` - Connection tester

### ✅ Documentation
- `SETUP_GUIDE.md` - Detailed setup instructions
- `backend/README.md` - Backend API documentation
- `INSTALLATION.md` - Full installation guide
- `BACKEND_SETUP.md` - Backend details
- `DATABASE_SETUP.md` - Database schema

---

## 🆘 Troubleshooting

### "npm: command not found"
→ Install Node.js from https://nodejs.org/

### "Port 5173 already in use"
→ Run: `npm run dev -- --port 3000`

### "Database connection failed"
→ Check XAMPP MySQL is running
→ Verify database name is `styleup_db`

### "CORS error"
→ Make sure backend is running at http://localhost/styleup-api

---

## 📚 Full Documentation

For detailed information, see:
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete setup guide
- **[INSTALLATION.md](./INSTALLATION.md)** - Installation instructions
- **[backend/README.md](./backend/README.md)** - API documentation

---

## 🎉 You're All Set!

Once Node.js is installed and you run `npm install`, you're ready to go!

**Questions?** Check the documentation files above.

**Happy Coding! 🚀**
