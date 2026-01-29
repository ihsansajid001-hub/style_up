# Quick Test Guide - Admin CRUD Operations

## 🎯 Quick Start

### Step 1: Load Sample Data
```bash
# Windows
LOAD_SAMPLE_DATA.bat

# Or manually in phpMyAdmin
# Import: backend/database/sample-data.sql
```

### Step 2: Start Servers
```bash
# Make sure XAMPP is running:
- Apache ✅
- MySQL ✅
```

### Step 3: Start Frontend
```bash
cd frontend
npm run dev
```

---

## 🔐 Admin Login Credentials

```
Email: admin1@styleup.com
Password: password

OR

Email: admin2@styleup.com
Password: password

OR

Email: superadmin@styleup.com
Password: password
```

---

## ✅ Test Checklist

### 1. Test User Management

#### READ (View Users)
- [ ] Login as admin
- [ ] Click "Users" in sidebar
- [ ] Should see 6 users (3 customers + 3 suppliers)
- [ ] Click "Refresh" button
- [ ] Data should reload from database

#### UPDATE (Edit User)
- [ ] Click "Edit" icon on any user
- [ ] Change name to "Test User Updated"
- [ ] Change status to "Suspended"
- [ ] Click "Save Changes"
- [ ] Should see success message
- [ ] Open phpMyAdmin → Check `users` table → Name should be updated

#### DELETE (Remove User)
- [ ] Click "View" icon on any user
- [ ] Click "Delete User" button
- [ ] Confirm deletion
- [ ] User should disappear from list
- [ ] Open phpMyAdmin → Check `users` table → User should be gone

---

### 2. Test Product Management

#### READ (View Products)
- [ ] Click "Products" in sidebar
- [ ] Should see 12 products from sample data
- [ ] Products should have images, prices, stock
- [ ] Click "Refresh" to reload

#### CREATE (Add Product)
- [ ] Click "Add Product" button
- [ ] Fill in:
  - Name: "Test Product"
  - Price: 99.99
  - Stock: 50
  - Category: "Fashion"
  - Description: "This is a test product"
- [ ] Click "Save"
- [ ] Should see success message
- [ ] Product should appear in list
- [ ] Open phpMyAdmin → Check `products` table → New product should be there

#### UPDATE (Edit Product)
- [ ] Click "Edit" icon on any product
- [ ] Change price to 149.99
- [ ] Change stock to 25
- [ ] Change status to "Inactive"
- [ ] Click "Save"
- [ ] Should see success message
- [ ] Open phpMyAdmin → Check `products` table → Changes should be saved

#### DELETE (Remove Product)
- [ ] Click "Delete" icon on any product
- [ ] Confirm deletion
- [ ] Product should disappear
- [ ] Open phpMyAdmin → Check `products` table → Product should be gone

---

## 🔍 Verify in Database

### Check Users Table
```sql
SELECT 
    u.user_id, 
    u.email, 
    u.role, 
    u.status,
    c.full_name as customer_name,
    s.business_name as supplier_name
FROM users u
LEFT JOIN customer c ON u.user_id = c.user_id
LEFT JOIN supplier s ON u.user_id = s.user_id;
```

### Check Products Table
```sql
SELECT 
    p.product_id,
    p.product_name,
    p.price,
    p.stock_quantity,
    p.status,
    c.category_name,
    s.business_name as supplier
FROM products p
LEFT JOIN category c ON p.category_id = c.category_id
LEFT JOIN supplier s ON p.supplier_id = s.supplier_id;
```

---

## 🎨 What You Should See

### User Management Screen
```
┌─────────────────────────────────────────────┐
│  Search: [____________]  [All Types] [All]  │
├─────────────────────────────────────────────┤
│  Total Users: 6  |  Customers: 3  |  Suppliers: 3  │
├─────────────────────────────────────────────┤
│  User              Type       Status   Actions │
│  John Doe          Customer   Active   👁 ✏️ 🚫 │
│  Jane Smith        Customer   Active   👁 ✏️ 🚫 │
│  Mike Wilson       Customer   Active   👁 ✏️ 🚫 │
│  Fashion Hub Inc   Supplier   Active   👁 ✏️ 🚫 │
│  Art Gallery Co    Supplier   Active   👁 ✏️ 🚫 │
│  Decor Masters     Supplier   Pending  👁 ✏️ 🚫 │
└─────────────────────────────────────────────┘
```

### Product Management Screen
```
┌─────────────────────────────────────────────┐
│  Search: [____________]  [All Categories]   │
│  [+ Add Product]                            │
├─────────────────────────────────────────────┤
│  Total: 12  |  Active: 11  |  Out of Stock: 1  │
├─────────────────────────────────────────────┤
│  Product           Price    Stock   Actions  │
│  🖼️ White T-Shirt   $29.99   100    👁 ✏️ 🗑️  │
│  🖼️ Denim Jeans     $79.99   75     👁 ✏️ 🗑️  │
│  🖼️ Leather Jacket  $199.99  30     👁 ✏️ 🗑️  │
│  🖼️ Abstract Sunset $299.99  5      👁 ✏️ 🗑️  │
│  ...                                        │
└─────────────────────────────────────────────┘
```

---

## 🐛 Common Issues & Solutions

### Issue: "Failed to load users"
**Solution:**
1. Check XAMPP - Apache and MySQL running?
2. Check database exists: `styleup_db`
3. Check sample data loaded
4. Check browser console for errors

### Issue: "Unauthorized"
**Solution:**
1. Logout and login again
2. Check admin exists in database:
   ```sql
   SELECT * FROM admin WHERE email = 'admin1@styleup.com';
   ```
3. Clear browser localStorage and login again

### Issue: Changes not saving
**Solution:**
1. Check browser console for errors
2. Check PHP error logs in XAMPP
3. Verify database connection in `backend/.env`
4. Check if tables have correct permissions

### Issue: No data showing
**Solution:**
1. Run `LOAD_SAMPLE_DATA.bat` again
2. Check if data exists in phpMyAdmin
3. Click "Refresh" button in admin panel
4. Check API URL in `frontend/.env`

---

## 📊 Expected Results

### After Adding Product:
- ✅ Product appears in admin panel
- ✅ Product exists in `products` table
- ✅ Product image exists in `product_images` table
- ✅ Success toast notification shown

### After Updating User:
- ✅ User details updated in admin panel
- ✅ Changes saved in `users` table
- ✅ Changes saved in `customer` or `supplier` table
- ✅ Success toast notification shown

### After Deleting Product:
- ✅ Product removed from admin panel
- ✅ Product deleted from `products` table
- ✅ Related images deleted from `product_images` table
- ✅ Success toast notification shown

---

## 🎉 Success Criteria

You'll know everything is working when:
- ✅ Admin can login successfully
- ✅ All users from database appear in User Management
- ✅ All products from database appear in Product Management
- ✅ Can add new products and they save to database
- ✅ Can edit products and changes save to database
- ✅ Can delete products and they're removed from database
- ✅ Can edit users and changes save to database
- ✅ Can delete users and they're removed from database
- ✅ Refresh button reloads data from database
- ✅ All changes visible in phpMyAdmin

---

## 📞 Need Help?

If something doesn't work:
1. Check browser console (F12)
2. Check XAMPP Apache error logs
3. Check database connection
4. Verify sample data is loaded
5. Make sure all files are saved
6. Restart Apache and refresh browser

**Everything should work perfectly now!** 🚀
