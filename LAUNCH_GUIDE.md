# 🚀 Style Up - Launch Guide

## ✅ Setup Complete!

Your Style Up e-commerce platform is ready to launch!

---

## 📊 Database Status

**Database Name:** `style_up_db`
**Total Products:** 49 products imported
**Categories:** Fashion, Paintings, Decorations, Accessories

### Products by Category:
- Fashion: 6 products
- Paintings: 16 products
- Decorations: 16 products
- Accessories: 11 products

---

## 🔐 Login Credentials

### Admin Login
- **URL:** http://localhost:5173 (Click "Admin" in navbar)
- **Email:** `admin1@styleup.com` OR `admin2@styleup.com`
- **Password:** `password`

### Test Supplier Account
- **Email:** `supplier@styleup.com`
- **Password:** `password`
- **Status:** APPROVED (can add products)

### Create Customer Account
- Go to http://localhost:5173
- Click "Register"
- Fill in your details
- Choose "Customer" as account type

---

## 🚀 How to Launch

### Step 1: Make sure XAMPP is running
```bash
# Check if Apache and MySQL are running in XAMPP Control Panel
# Both should show "Running" status
```

### Step 2: Start the Frontend
```bash
cd frontend
npm run dev
```

The website will open at: **http://localhost:5173**

---

## 🌐 Website Structure

### Customer Features:
- ✅ Browse products by category (Fashion, Paintings, Decorations, Accessories)
- ✅ Search and filter products
- ✅ Add to cart
- ✅ Add to wishlist
- ✅ Place orders
- ✅ Track orders
- ✅ Write reviews
- ✅ View order history

### Supplier Features:
- ✅ Add new products
- ✅ Manage own products
- ✅ View sales statistics
- ✅ Manage orders for their products

### Admin Features:
- ✅ Manage all users
- ✅ Manage all products
- ✅ Approve/reject suppliers
- ✅ Approve/reject products
- ✅ Manage orders
- ✅ View analytics dashboard
- ✅ Activity logs
- ✅ Trash management (restore deleted items)

---

## 📁 API Endpoints Available

### Authentication
- `POST /api/auth/register.php` - Register new user/supplier
- `POST /api/auth/login.php` - User/supplier login
- `POST /api/admin/login.php` - Admin login

### Products
- `GET /api/products/get-all.php` - Get all products
- `GET /api/products/get-by-id.php?id={id}` - Get product details

### Categories
- `GET /api/categories/get-all.php` - Get all categories

---

## 🎯 Quick Start Guide

### For Customers:
1. Go to http://localhost:5173
2. Click "Register" and create an account
3. Browse products
4. Add items to cart
5. Checkout and place order

### For Suppliers:
1. Register as "Supplier"
2. Wait for admin approval (or login with test supplier account)
3. Add products from supplier dashboard
4. Manage your products and orders

### For Admins:
1. Go to http://localhost:5173
2. Click "Admin" in navbar
3. Login with admin credentials
4. Access admin dashboard
5. Manage users, products, orders, etc.

---

## 🔧 Troubleshooting

### If products don't show:
1. Check XAMPP MySQL is running
2. Verify database `style_up_db` exists
3. Check API URL in `frontend/.env` is correct

### If login doesn't work:
1. Check XAMPP Apache is running
2. Verify backend files are in `C:\xampp\htdocs\styleup-api\`
3. Check browser console for errors

### If images don't load:
- Images are using Unsplash URLs (requires internet connection)

---

## 📝 Database Tables

All 19 tables created:
- users, customer, supplier, address
- category, products, product_images, product_review
- wishlist, cart, cart_item
- orders, order_item
- payment, payment_method
- admin, activity_logs, notifications, trash

---

## 🎉 You're Ready!

Your e-commerce platform is fully functional with:
- ✅ Complete database with real products
- ✅ Working authentication system
- ✅ Product management
- ✅ Order system
- ✅ Admin dashboard
- ✅ Supplier system

**Start the frontend and begin shopping!** 🛍️

