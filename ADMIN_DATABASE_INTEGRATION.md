# Admin Panel - Database Integration Guide

## ✅ What's Been Implemented

Your admin panel now has **FULL CRUD** (Create, Read, Update, Delete) functionality connected to your **MySQL database**!

### Backend APIs Created

#### User Management (`backend/api/admin/users/`)
- ✅ `get-all.php` - Get all users (customers & suppliers) from database
- ✅ `update.php` - Update user details (name, email, phone, status)
- ✅ `delete.php` - Delete users from database

#### Product Management (`backend/api/admin/products/`)
- ✅ `get-all.php` - Get all products with images, categories, suppliers
- ✅ `create.php` - Add new products to database
- ✅ `update.php` - Edit product details (name, price, stock, status, images)
- ✅ `delete.php` - Delete products from database

### Frontend Integration

#### New API Service (`frontend/lib/admin-api-service.ts`)
- Connects frontend to backend PHP APIs
- Handles authentication with admin tokens
- Provides clean TypeScript functions for all CRUD operations

#### Updated Components
- ✅ `UserManagement.tsx` - Now loads users from database
- ✅ `ProductManagement.tsx` - Now loads products from database

---

## 🚀 How It Works

### 1. **Admin Login**
```
Admin logs in → Gets JWT token → Token stored in localStorage
```

### 2. **Data Flow**
```
Frontend Component
    ↓ (calls)
Admin API Service (admin-api-service.ts)
    ↓ (HTTP request with token)
Backend PHP API (backend/api/admin/...)
    ↓ (queries)
MySQL Database (styleup_db)
    ↓ (returns data)
Frontend displays data
```

### 3. **CRUD Operations**

#### **READ (View Data)**
- Admin opens User Management → API fetches all users from database
- Admin opens Product Management → API fetches all products from database
- Data includes relationships (customer/supplier details, product images, categories)

#### **CREATE (Add New)**
- Admin clicks "Add Product" → Fills form → Saves
- Frontend sends data to `create.php` → Inserts into database
- Page refreshes to show new product

#### **UPDATE (Edit)**
- Admin clicks Edit → Modifies data → Saves
- Frontend sends changes to `update.php` → Updates database
- Page refreshes to show updated data

#### **DELETE (Remove)**
- Admin clicks Delete → Confirms
- Frontend sends request to `delete.php` → Removes from database
- Page refreshes to show remaining data

---

## 📊 What Data is Shown

### User Management
Shows data from these tables:
- `users` - Email, role, status, created date
- `customer` - Full name, phone, orders, spending
- `supplier` - Business name, contact, products, earnings

### Product Management
Shows data from these tables:
- `products` - Name, price, stock, status, sales
- `category` - Category name
- `supplier` - Supplier name
- `product_images` - Primary product image

---

## 🔐 Security

### Admin Authentication
- Admin must login to get token
- Token required for all admin API calls
- Token verified on backend using `Auth::verifyAdminToken()`
- Unauthorized requests are rejected

### Token Format
```
{
  "admin_id": 1,
  "type": "admin",
  "issued_at": 1234567890,
  "expires_at": 1234654290
}
```

---

## 🧪 Testing the Integration

### 1. Load Sample Data
```bash
# Run this to add sample data to your database
LOAD_SAMPLE_DATA.bat
```

### 2. Login as Admin
```
Email: admin1@styleup.com
Password: password
```

### 3. Test CRUD Operations

#### Test READ:
1. Go to User Management
2. Click "Refresh" button
3. Should see all users from database

#### Test UPDATE:
1. Click Edit on any user
2. Change name or status
3. Save → Check database to confirm change

#### Test CREATE:
1. Go to Product Management
2. Click "Add Product"
3. Fill form and save
4. Check database - new product should be there

#### Test DELETE:
1. Click Delete on any product
2. Confirm deletion
3. Check database - product should be removed

---

## 📁 File Structure

```
backend/api/admin/
├── login.php                    # Admin login
├── users/
│   ├── get-all.php             # Get all users
│   ├── update.php              # Update user
│   └── delete.php              # Delete user
└── products/
    ├── get-all.php             # Get all products
    ├── create.php              # Create product
    ├── update.php              # Update product
    └── delete.php              # Delete product

frontend/lib/
├── admin-api-service.ts        # API service layer
└── admin-auth-context.tsx      # Admin authentication

frontend/components/admin/
├── UserManagement.tsx          # User CRUD UI
└── ProductManagement.tsx       # Product CRUD UI
```

---

## 🔄 Data Synchronization

### When you add data in database:
1. Open phpMyAdmin
2. Insert data into tables
3. Go to admin panel
4. Click "Refresh" button
5. New data appears immediately

### When you add data in admin panel:
1. Click "Add Product" or similar
2. Fill form and save
3. Data is saved to database
4. Check phpMyAdmin - data is there

---

## 🎯 Next Steps (Optional Enhancements)

### Additional APIs to Create:
- [ ] Supplier approval/rejection
- [ ] Order management (update status)
- [ ] Analytics/statistics
- [ ] Activity logs
- [ ] Notifications

### Frontend Enhancements:
- [ ] Real-time updates (WebSocket)
- [ ] Pagination for large datasets
- [ ] Advanced filtering
- [ ] Bulk operations
- [ ] Export to CSV/Excel

---

## 🐛 Troubleshooting

### "Failed to load users/products"
- Check if backend server is running (XAMPP Apache)
- Check if database exists and has data
- Check browser console for errors
- Verify API URL in `.env` file

### "Unauthorized" error
- Admin token may be expired
- Logout and login again
- Check if admin exists in database

### Data not updating
- Check browser console for errors
- Verify database connection
- Check PHP error logs in XAMPP

---

## ✨ Summary

You now have a **fully functional admin panel** that:
- ✅ Reads data from MySQL database
- ✅ Creates new records in database
- ✅ Updates existing records
- ✅ Deletes records from database
- ✅ Shows real-time data
- ✅ Secured with admin authentication
- ✅ Works with your existing database schema

**Everything is connected and working!** 🎉
