# 🚀 Run Project with Git Bash

Since Node.js is installed and works in Git Bash, follow these steps:

---

## 📋 Step 1: Open Git Bash

1. Right-click in your project folder: `C:\Users\user\Desktop\stup\stup`
2. Select **"Git Bash Here"**

OR

1. Open Git Bash
2. Navigate to project:
   ```bash
   cd /c/Users/user/Desktop/stup/stup
   ```

---

## 📋 Step 2: Verify Node.js

In Git Bash, run:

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

## 📋 Step 3: Run the Install Script

### Option A: Use the automated script

```bash
# Make script executable
chmod +x install-and-run.sh

# Run the script
./install-and-run.sh
```

This will automatically:
- Check Node.js installation
- Navigate to frontend folder
- Install dependencies
- Start the development server

### Option B: Manual commands

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

---

## 📋 Step 4: Access the Application

Once the server starts, you'll see:

```
  VITE v6.0.11  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open your browser and visit: **http://localhost:5173**

---

## 🎯 Quick Commands (Git Bash)

```bash
# Check Node.js
node --version
npm --version

# Navigate to project
cd /c/Users/user/Desktop/stup/stup

# Navigate to frontend
cd frontend

# Install dependencies (first time only)
npm install

# Run development server
npm run dev

# Stop server
Ctrl + C
```

---

## 🔧 Alternative: Quick Start Script

For subsequent runs (after first install):

```bash
# Make script executable
chmod +x quick-start.sh

# Run it
./quick-start.sh
```

---

## 📁 Project Structure

```
stup/
├── frontend/          ← React app (run from here)
│   ├── components/
│   ├── lib/
│   ├── src/
│   └── package.json
└── backend/           ← PHP backend (setup later)
```

---

## 🐛 Troubleshooting

### Issue: "npm install" is slow
**Solution:** This is normal. It takes 2-5 minutes to download all packages.

### Issue: Port 5173 already in use
**Solution:**
```bash
npm run dev -- --port 3000
```

### Issue: Permission denied on scripts
**Solution:**
```bash
chmod +x install-and-run.sh
chmod +x quick-start.sh
```

### Issue: "Cannot find module"
**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Success Checklist

After running `npm run dev`:

- [ ] No errors in Git Bash
- [ ] See "Local: http://localhost:5173/"
- [ ] Browser opens automatically
- [ ] Homepage loads
- [ ] Can navigate the site

---

## 🎮 Test the Application

1. **Homepage** - Browse products
2. **Register** - Create account
3. **Login** - Login with account
4. **Admin** - Press `Shift + Ctrl + A`
   - Email: admin@styleup.com
   - Password: Admin@123

---

## 📝 Next Steps

After frontend is running:

1. ✅ Frontend working
2. ⏳ Setup backend (XAMPP + MySQL)
3. ⏳ Connect frontend to backend

See **SETUP_GUIDE.md** for backend setup.

---

## 🎉 You're Ready!

Open Git Bash in your project folder and run:

```bash
./install-and-run.sh
```

Or manually:

```bash
cd frontend
npm install
npm run dev
```

**Happy Coding! 🚀**
