# 🚀 Run Your Project - Step by Step

## ⚠️ IMPORTANT: Restart Required!

After installing Node.js, you **MUST restart** your terminal or computer for the changes to take effect.

---

## 📋 Step-by-Step Instructions

### Step 1: Restart Your Terminal

**Option A: Restart Terminal**
1. Close this PowerShell/Command Prompt window
2. Open a new PowerShell/Command Prompt window
3. Navigate back to your project:
   ```bash
   cd C:\Users\user\Desktop\stup\stup
   ```

**Option B: Restart Computer (Recommended)**
1. Restart your computer
2. Open PowerShell/Command Prompt
3. Navigate to your project:
   ```bash
   cd C:\Users\user\Desktop\stup\stup
   ```

---

### Step 2: Verify Node.js Installation

After restarting, run these commands:

```bash
node --version
npm --version
```

You should see:
```
v18.x.x  (or higher)
9.x.x    (or higher)
```

If you still see "not recognized", Node.js is not installed correctly. Download and install from: https://nodejs.org/

---

### Step 3: Navigate to Frontend Folder

```bash
cd frontend
```

---

### Step 4: Install Dependencies

```bash
npm install
```

This will:
- Download all required packages
- Create `node_modules` folder
- Create `package-lock.json` file
- Take 2-5 minutes depending on internet speed

You'll see output like:
```
added 500+ packages in 2m
```

---

### Step 5: Run the Development Server

```bash
npm run dev
```

You should see:
```
  VITE v6.0.11  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

---

### Step 6: Open in Browser

The app should automatically open in your browser at:
**http://localhost:5173**

If it doesn't open automatically, manually visit: http://localhost:5173

---

## 🎯 Quick Commands Reference

```bash
# Navigate to project
cd C:\Users\user\Desktop\stup\stup

# Navigate to frontend
cd frontend

# Install dependencies (first time only)
npm install

# Run development server
npm run dev

# Stop the server
Press Ctrl + C
```

---

## 🐛 Troubleshooting

### Issue: "node is not recognized"
**Solution:**
1. Restart your terminal/computer
2. If still not working, reinstall Node.js from https://nodejs.org/
3. During installation, make sure "Add to PATH" is checked

### Issue: "npm install" fails
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Try again
npm install
```

### Issue: Port 5173 already in use
**Solution:**
```bash
# Use a different port
npm run dev -- --port 3000
```

### Issue: "Cannot find module"
**Solution:**
```bash
# Delete node_modules and reinstall
rmdir /s /q node_modules
del package-lock.json
npm install
```

---

## 📁 Project Structure Reminder

```
style-up/
├── frontend/          ← You are here
│   ├── components/
│   ├── lib/
│   ├── src/
│   ├── package.json
│   └── ...
└── backend/           ← PHP backend (setup later)
```

---

## ✅ Success Checklist

After running `npm run dev`, you should see:

- [ ] No errors in terminal
- [ ] "Local: http://localhost:5173/" message
- [ ] Browser opens automatically
- [ ] Homepage loads
- [ ] No console errors in browser (F12)

---

## 🎮 Testing the App

Once the app is running:

1. **Homepage** - Should load with products
2. **Navigation** - Click Shop, Fashion, Decorations
3. **Register** - Create a new account
4. **Login** - Login with your account
5. **Admin** - Press `Shift + Ctrl + A`
   - Email: admin@styleup.com
   - Password: Admin@123

---

## 🔧 Backend Setup (Later)

After frontend is running, you can setup the backend:

1. Install XAMPP
2. Copy backend folder to `C:\xampp\htdocs\styleup-api`
3. Create database in phpMyAdmin
4. Import `backend/database/schema.sql`

See **SETUP_GUIDE.md** for detailed backend setup.

---

## 📞 Need Help?

If you encounter issues:

1. Check **SETUP_GUIDE.md** for detailed instructions
2. Check **QUICK_REFERENCE.md** for quick commands
3. Make sure Node.js is properly installed
4. Make sure you restarted your terminal

---

## 🎉 You're Almost There!

Just restart your terminal and run:

```bash
cd C:\Users\user\Desktop\stup\stup\frontend
npm install
npm run dev
```

**Happy Coding! 🚀**
