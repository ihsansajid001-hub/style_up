# Fix Admin Login & Add Sample Data

## Problem
- Can't login to admin panel at `/admin`
- Database tables are empty
- Need sample data for testing

## Solution

### Option 1: Run Batch File (Easiest)

1. **Double-click:** `FIX_DATABASE_NOW.bat`
2. **Enter MySQL password** when prompted (usually empty, just press Enter)
3. **Done!**

### Option 2: Run SQL Manually

1. **Open phpMyAdmin:** `http://localhost/phpmyadmin`
2. **Select database:** `styleup_db`
3. **Click SQL tab**
4. **Copy entire content** from `backend/database/fix-database-complete.sql`
5. **Paste and click Go**
6. **Done!**

## What Gets Added

### 1. Admin Account
- **Email:** admin1@styleup.com
- **Password:** admin123
- **Table:** `admin` (for admin login)
- **Also in:** `users` table (for consistency)

### 2. Sample Categories (5)
- Fashion
- Electronics
- Home & Decor
- Paintings
- Accessories

### 3. Sample Suppliers (3)
- **TechStore Inc** (supplier1@styleup.com / admin123)
- **Fashion Hub** (supplier2@styleup.com / admin123)
- **Art Gallery** (supplier3@styleup.com / admin123)

### 4. Sample Customers (3)
- customer1@test.com / admin123
- customer2@test.com / admin123
- customer3@test.com / admin123

### 5. Sample Products (9)
- 3 Electronics (Headphones, Smart Watch, Speaker)
- 3 Fashion (T-Shirt, Jeans, Jacket)
- 3 Paintings (Abstract, Landscape, Modern)

### 6. Sample Orders (3)
- 1 Pending order
- 1 Processing order
- 1 Shipped order

### 7. Product Variants Table
- For storing colors and sizes
- Links to products table

## After Running

### Test Admin Login
1. Go to: `http://localhost:5173/admin`
2. Email: `admin1@styleup.com`
3. Password: `admin123`
4. Click Login
5. ✅ Should work!

### Test Supplier Login
1. Go to: `http://localhost:5173/login`
2. Email: `supplier1@styleup.com`
3. Password: `admin123`
4. ✅ Should see supplier dashboard

### Test Customer Login
1. Go to: `http://localhost:5173/login`
2. Email: `customer1@test.com`
3. Password: `admin123`
4. ✅ Should see customer view

## Verify in Database

Run these queries in phpMyAdmin:

```sql
-- Check admin account
SELECT * FROM admin;

-- Check categories
SELECT * FROM categories;

-- Check suppliers
SELECT * FROM suppliers;

-- Check products
SELECT * FROM products;

-- Check orders
SELECT * FROM orders;
```

## Troubleshooting

### "Can't connect to MySQL"
- Make sure XAMPP is running
- Check MySQL is started in XAMPP Control Panel

### "Database doesn't exist"
- Create database first: `CREATE DATABASE styleup_db;`
- Then run the fix script

### "Table doesn't exist"
- Run complete schema first: `backend/database/complete-schema.sql`
- Then run fix script

### "Still can't login"
- Check browser console for errors (F12)
- Check backend URL in `frontend/.env`
- Verify: `VITE_API_URL=http://localhost/styleup/backend/api`

## All Passwords

For testing, all accounts use the same password: **admin123**

This is the hashed version in database:
```
$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
```

## Next Steps

After fixing:
1. ✅ Login as admin
2. ✅ View sample products
3. ✅ Approve/reject products
4. ✅ Manage orders
5. ✅ Test complete workflow
