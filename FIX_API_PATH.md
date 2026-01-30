# Fix API Path Issue

## Problem
Your frontend is trying to access: `http://localhost/styleup-api/api`
But your backend files are in a different location.

## Solution Options

### Option 1: Update Frontend .env (RECOMMENDED)
Change your frontend `.env` file to match where your backend actually is:

```env
# If your backend is at C:\xampp\htdocs\styleup\backend
VITE_API_URL=http://localhost/styleup/backend/api

# OR if your backend is at C:\xampp\htdocs\styleup-api\api
VITE_API_URL=http://localhost/styleup-api/api
```

### Option 2: Copy Backend to Match .env
Copy your backend folder to match the .env URL:

1. Copy `C:\xampp\htdocs\styleup\backend` 
2. To `C:\xampp\htdocs\styleup-api`
3. So the structure is:
   ```
   C:\xampp\htdocs\styleup-api\
   ├── api\
   │   ├── admin\
   │   ├── auth\
   │   ├── categories\
   │   └── ...
   ├── config\
   ├── includes\
   └── ...
   ```

## Quick Fix Steps

1. **Check where your backend actually is:**
   - Open File Explorer
   - Go to `C:\xampp\htdocs\`
   - Look for your backend folder

2. **Update frontend/.env to match:**
   ```bash
   # Edit frontend/.env
   VITE_API_URL=http://localhost/YOUR_ACTUAL_BACKEND_PATH/api
   ```

3. **Restart your dev server:**
   ```bash
   cd frontend
   npm run dev
   ```

## Current Configuration

Your `.env` currently says:
```
VITE_API_URL=http://localhost/styleup-api/api
```

This means your backend should be at:
```
C:\xampp\htdocs\styleup-api\api\
```

## Test Your Backend

Visit in browser:
- http://localhost/styleup-api/api/categories/get-all.php
- Should return JSON with categories

If you get 404, the path is wrong!
