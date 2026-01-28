# 🔌 Connect Backend to Frontend - Quick Guide

Your frontend is **ready to connect** to the PHP backend! Here's how to do it when you're ready:

## 📋 Current Status

✅ **Frontend**: Running at http://localhost:5173  
✅ **Routing**: All pages have proper URLs  
✅ **Styling**: Brand colors and design intact  
✅ **API Service**: Ready to connect (currently using localStorage)  
⏳ **Backend**: Ready to connect (waiting for database)  

---

## 🚀 Quick Connect Steps (When Database is Ready)

### Step 1: Setup Backend (XAMPP/WAMP)

1. **Copy backend folder to web server:**
   ```bash
   # For XAMPP (Windows)
   copy backend C:\xampp\htdocs\styleup-api\
   
   # For XAMPP (Mac/Linux)
   cp -r backend /Applications/XAMPP/htdocs/styleup-api/
   ```

2. **Start Apache & MySQL** in XAMPP/WAMP

3. **Create Database:**
   - Open phpMyAdmin: http://localhost/phpmyadmin
   - Create database: `styleup_db`
   - Import: `backend/database/schema.sql`

4. **Configure Database Connection:**
   Edit `backend/config/database.php`:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'styleup_db');
   define('DB_USER', 'root');
   define('DB_PASS', ''); // Your MySQL password
   ```

5. **Test Backend:**
   Visit: http://localhost/styleup-api/test-connection.php
   
   Should see:
   ```json
   {
     "success": true,
     "message": "Database connection successful"
   }
   ```

### Step 2: Connect Frontend to Backend

1. **Update Frontend Environment:**
   Edit `frontend/.env`:
   ```env
   VITE_USE_REAL_API=true
   ```

2. **Restart Frontend Dev Server:**
   ```bash
   # Stop current server (Ctrl+C)
   # Then restart:
   cd frontend
   npm run dev
   ```

3. **Test Login:**
   - Go to http://localhost:5173/login
   - Try demo account:
     - Email: `user@styleup.com`
     - Password: `password123`

---

## 📁 Backend Structure

```
backend/
├── api/
│   └── auth/
│       ├── login.php          ← Login endpoint
│       ├── register.php       ← Register endpoint
│       ├── logout.php         ← Logout endpoint
│       └── verify-token.php   ← Token verification
├── config/
│   ├── database.php           ← Database config (UPDATE THIS)
│   ├── cors.php               ← CORS headers
│   └── constants.php          ← App constants
├── includes/
│   ├── Auth.class.php         ← Authentication logic
│   ├── Database.class.php     ← Database wrapper
│   ├── Response.class.php     ← API responses
│   └── Validator.class.php    ← Input validation
├── database/
│   └── schema.sql             ← Database schema
├── .htaccess                  ← Apache config
├── index.php                  ← API router
└── test-connection.php        ← Test database
```

---

## 🔄 How It Works

### Current Setup (localStorage)
```
Frontend → localStorage → Mock Data
```

### After Backend Connection
```
Frontend → API Service → PHP Backend → MySQL Database
```

### API Service Layer
The `frontend/lib/api-service.ts` file handles all API calls:
- When `USE_REAL_API = false`: Uses localStorage (current)
- When `USE_REAL_API = true`: Calls PHP backend

**You only need to change ONE variable to switch!**

---

## 🔌 API Endpoints Ready

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify-token` - Verify JWT token

### Products
- `GET /api/products/get-all` - Get all products
- `POST /api/products/create` - Create product
- `PUT /api/products/update` - Update product
- `DELETE /api/products/delete` - Delete product

### Orders
- `GET /api/orders/get-all` - Get all orders
- `POST /api/orders/create` - Create order
- `PUT /api/orders/update-status` - Update order status

### Users
- `GET /api/users/get-all` - Get all users (admin)
- `PUT /api/users/update-profile` - Update user profile

### Suppliers
- `GET /api/suppliers/get-all` - Get all suppliers
- `POST /api/suppliers/register` - Register supplier
- `PUT /api/suppliers/approve` - Approve supplier (admin)

---

## 🛠️ Troubleshooting

### Issue: "Database connection failed"
**Solution:**
1. Check MySQL is running in XAMPP/WAMP
2. Verify credentials in `backend/config/database.php`
3. Ensure database `styleup_db` exists

### Issue: "CORS error"
**Solution:**
1. Check `backend/config/cors.php` has correct frontend URL
2. Ensure Apache mod_headers is enabled

### Issue: "404 Not Found" on API calls
**Solution:**
1. Verify backend is at `http://localhost/styleup-api`
2. Check `.htaccess` file exists in backend folder
3. Ensure mod_rewrite is enabled in Apache

---

## 📝 Demo Accounts (After Database Setup)

### Regular User
```
Email: user@styleup.com
Password: password123
```

### Supplier
```
Email: supplier@styleup.com
Password: password123
```

### Admin
```
Email: admin@styleup.com
Password: Admin@123
```

---

## ✅ Checklist

Before connecting backend:
- [ ] XAMPP/WAMP installed and running
- [ ] MySQL database created (`styleup_db`)
- [ ] Database schema imported (`schema.sql`)
- [ ] Backend files copied to web server
- [ ] Database credentials configured
- [ ] Backend test successful (test-connection.php)

To connect:
- [ ] Set `VITE_USE_REAL_API=true` in `frontend/.env`
- [ ] Restart frontend dev server
- [ ] Test login with demo account

---

## 📚 Additional Resources

- **Backend Setup**: See `BACKEND_SETUP.md`
- **Database Setup**: See `DATABASE_SETUP.md`
- **Full Installation**: See `INSTALLATION.md`
- **API Documentation**: See `backend/README.md`

---

**Your app is ready! Just connect the database when you're ready.** 🎉
