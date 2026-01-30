# Admin Features Setup & Test Guide

## 🚀 Quick Start (Easiest Way)

Just run this one script:

```cmd
RUN_ADMIN_SETUP_AND_TEST.bat
```

This will:
1. ✅ Setup the database with all tables
2. ✅ Create test data (categories, pending supplier, pending product)
3. ✅ Verify admin account
4. ✅ Run tests to confirm everything works

---

## 📋 Manual Setup (Step by Step)

If you prefer to run each step manually:

### Step 1: Setup Database
```cmd
SETUP_ADMIN_DATABASE.bat
```
This runs the SQL script to create tables and test data.

### Step 2: Test Everything
```cmd
TEST_ADMIN_FEATURES.bat
```
This runs PHP tests to verify the setup.

---

## 🔐 Login Credentials

### Admin Account
- **URL**: http://localhost:5173/admin
- **Email**: admin@styleup.com
- **Password**: admin123

### Test Supplier Account (for testing)
- **Email**: testsupplier@styleup.com
- **Password**: supplier123

---

## ✅ What Gets Created

### 1. Categories
- Fashion
- Decorations
- Paintings
- Jewelry
- Furniture

### 2. Test Pending Supplier
- Business Name: Test Supplier Co.
- Email: testsupplier@styleup.com
- Status: Pending (not verified)

### 3. Test Pending Product
- Name: Test Pending Product
- Price: $99.99
- Status: Pending approval
- From: Test Supplier Co.

---

## 🧪 Testing the Features

### 1. Category Management
1. Login to admin dashboard
2. Click "Category Management"
3. Try these actions:
   - ✅ Click "Add Category" to create new category
   - ✅ Click edit icon to modify a category
   - ✅ Click delete icon to remove a category
   - ✅ Toggle active/inactive status
   - ✅ Search for categories

### 2. Pending Suppliers
1. Go to "Pending Approval" section
2. Click "Suppliers" tab
3. You should see "Test Supplier Co."
4. Try these actions:
   - ✅ Click "View" to see full details
   - ✅ Click "Approve" to verify the supplier
   - ✅ Click "Reject" to remove the supplier

### 3. Pending Products
1. Go to "Pending Approval" section
2. Click "Products" tab
3. You should see "Test Pending Product"
4. Try these actions:
   - ✅ Click "View" to see full product details
   - ✅ Click "Approve" to make product live
   - ✅ Click "Reject" to hide the product

---

## 🔧 Troubleshooting

### Database Connection Error
```
Error: Could not connect to database
```
**Solution**: Make sure MySQL is running
```cmd
restart-mysql.bat
```

### No Pending Items Showing
**Solution**: Run the setup script again
```cmd
RUN_ADMIN_SETUP_AND_TEST.bat
```

### CORS Errors in Browser
**Solution**: 
1. Restart Apache
2. Restart frontend dev server
```cmd
cd frontend
npm run dev
```

### Admin Login Not Working
**Solution**: Reset admin password
```cmd
cd backend
php reset-admin-password.php
```

---

## 📁 Files Created

### Scripts
- `RUN_ADMIN_SETUP_AND_TEST.bat` - Master setup script
- `SETUP_ADMIN_DATABASE.bat` - Database setup only
- `TEST_ADMIN_FEATURES.bat` - Testing only

### Backend Files
- `backend/database/setup-admin-features.sql` - SQL setup script
- `backend/test-admin-features.php` - PHP test script

### Frontend Components (Already Updated)
- `frontend/components/admin/CategoryManagement.tsx` - Category CRUD
- `frontend/components/admin/PendingApproval.tsx` - Supplier & Product approval

---

## 🎯 Expected Results

After running the setup, you should see:

```
==============================================
SUMMARY
==============================================
✓ Categories: 5
✓ Pending Suppliers: 1
✓ Pending Products: 1

==============================================
NEXT STEPS
==============================================
1. Login to admin dashboard:
   URL: http://localhost:5173/admin
   Email: admin@styleup.com
   Password: admin123

✓ All tests completed successfully!
```

---

## 🔄 Workflow Example

### Complete Supplier → Product Approval Flow

1. **Supplier Signs Up**
   - Supplier registers at `/register` (role: supplier)
   - Account is created but `is_verified = FALSE`

2. **Admin Reviews Supplier**
   - Admin sees supplier in "Pending Approval → Suppliers"
   - Admin clicks "View" to check details
   - Admin clicks "Approve" → `is_verified = TRUE`

3. **Supplier Adds Product**
   - Verified supplier can now add products
   - Product is created with `approval_status = 'PENDING'`

4. **Admin Reviews Product**
   - Admin sees product in "Pending Approval → Products"
   - Admin clicks "View" to check details
   - Admin clicks "Approve" → `approval_status = 'APPROVED'`
   - Product now appears in shop for customers

---

## 📞 Need Help?

If something doesn't work:
1. Check MySQL is running
2. Check database exists: `styleup_db`
3. Run the setup script again
4. Check browser console for errors
5. Check backend `.env` file has correct database credentials

---

## ✨ Features Summary

✅ **Category Management**
- Full CRUD operations
- Parent/child categories
- Active/inactive toggle
- Search and filter

✅ **Pending Approvals**
- Supplier verification workflow
- Product approval workflow
- View details before decision
- Approve/Reject actions
- Real-time updates

✅ **Backend Integration**
- All connected to real PHP APIs
- Database-driven
- Proper authentication
- CORS configured

---

**Ready to test? Run `RUN_ADMIN_SETUP_AND_TEST.bat` now!**
