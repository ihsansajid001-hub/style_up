# 🚀 Quick Test Reference

## Run This One Script

```cmd
COMPLETE_SETUP_AND_TEST.bat
```

This does EVERYTHING:
1. ✅ Sets up database
2. ✅ Creates test data
3. ✅ Tests all endpoints
4. ✅ Shows you what to do next

---

## 📋 What Gets Tested

### ✅ Database Setup
- Creates category table
- Creates supplier table  
- Creates products table with approval_status
- Adds 5 default categories
- Creates test pending supplier
- Creates test pending product
- Verifies admin account

### ✅ API Endpoints
- `POST /admin/login.php` - Admin login
- `GET /admin/categories/get-all.php` - Get categories
- `POST /admin/categories/create.php` - Create category
- `PUT /admin/categories/update.php` - Update category
- `DELETE /admin/categories/delete.php` - Delete category
- `GET /admin/suppliers/get-all.php` - Get suppliers
- `GET /admin/products/get-pending.php` - Get pending products
- `GET /admin/products/get-all.php` - Get all products
- `POST /admin/products/approve.php` - Approve product
- `POST /admin/products/reject.php` - Reject product

---

## 🎯 Expected Output

```
================================================
✓✓✓ ALL TESTS PASSED! ✓✓✓
================================================

DATABASE:
 ✓ 5 Categories (Fashion, Decorations, etc.)
 ✓ 1 Pending Supplier (Test Supplier Co.)
 ✓ 1 Pending Product (Test Pending Product)
 ✓ Admin account verified

API ENDPOINTS TESTED:
 ✓ Admin Login
 ✓ Category Management (GET, POST, PUT, DELETE)
 ✓ Supplier Management (GET)
 ✓ Product Management (GET, Approve, Reject)
```

---

## 🧪 Manual Testing Checklist

After running the script, test these in the UI:

### Category Management
- [ ] Login to admin dashboard
- [ ] Click "Category Management"
- [ ] See 5 categories listed
- [ ] Click "Add Category" button
- [ ] Fill form and create new category
- [ ] Click edit icon on a category
- [ ] Update category details
- [ ] Click delete icon on test category
- [ ] Confirm deletion works
- [ ] Search for a category
- [ ] Toggle active/inactive status

### Pending Suppliers
- [ ] Click "Pending Approval" in sidebar
- [ ] Click "Suppliers" tab
- [ ] See "Test Supplier Co." listed
- [ ] See yellow "Pending" badge
- [ ] Click "View" button
- [ ] Modal opens with full details
- [ ] Click "Approve" in modal
- [ ] Supplier disappears from pending list
- [ ] Check supplier is now in verified list

### Pending Products
- [ ] Stay in "Pending Approval"
- [ ] Click "Products" tab
- [ ] See "Test Pending Product" listed
- [ ] See product image (or placeholder)
- [ ] See price $99.99
- [ ] See supplier name
- [ ] Click "View" button
- [ ] Modal opens with full product details
- [ ] Click "Approve" in modal
- [ ] Product disappears from pending list
- [ ] Check product is now in main product list

---

## 🔐 Login Credentials

### Admin Dashboard
```
URL: http://localhost:5173/admin
Email: admin@styleup.com
Password: admin123
```

### Test Supplier (for testing supplier flow)
```
Email: testsupplier@styleup.com
Password: supplier123
```

---

## 🔧 Troubleshooting

### Script fails at database setup
```cmd
restart-mysql.bat
```
Then run the script again.

### Script fails at endpoint tests
**Check Apache is running:**
- Open: http://localhost/styleup-api/api/index.php
- Should see: "StyleUp API is running"

**Check backend location:**
- Backend should be at: `C:\xampp\htdocs\styleup-api`

### Frontend shows CORS errors
1. Restart Apache
2. Restart frontend:
```cmd
cd frontend
npm run dev
```

### No pending items showing in UI
Run setup again:
```cmd
COMPLETE_SETUP_AND_TEST.bat
```

---

## 📁 All Test Scripts

| Script | Purpose |
|--------|---------|
| `COMPLETE_SETUP_AND_TEST.bat` | ⭐ Main script - does everything |
| `SETUP_ADMIN_DATABASE.bat` | Database setup only |
| `TEST_ADMIN_FEATURES.bat` | PHP verification only |
| `TEST_ENDPOINTS.bat` | API endpoint tests only |

---

## 🎬 Quick Start Commands

```cmd
# 1. Run complete setup and test
COMPLETE_SETUP_AND_TEST.bat

# 2. Start frontend (in new terminal)
cd frontend
npm run dev

# 3. Open browser
http://localhost:5173/admin

# 4. Login
Email: admin@styleup.com
Password: admin123
```

---

## ✅ Success Indicators

You'll know everything works when:

1. ✅ Script shows "ALL TESTS PASSED"
2. ✅ You can login to admin dashboard
3. ✅ Category Management shows 5 categories
4. ✅ Pending Approval shows 1 supplier
5. ✅ Pending Approval shows 1 product
6. ✅ You can approve/reject items
7. ✅ No CORS errors in browser console

---

**Ready? Run `COMPLETE_SETUP_AND_TEST.bat` now!** 🚀
