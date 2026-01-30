# 📦 Supplier Products Management Guide

## Overview
This guide explains how to add sample products to the database that suppliers can edit, update, and delete.

## Quick Start

### Method 1: Run PHP Script (EASIEST)
```bash
RUN_ADD_PRODUCTS.bat
```

This will:
1. Copy the PHP script to XAMPP
2. Open it in your browser
3. Add 32 products automatically
4. Show success message

### Method 2: Run SQL Script
```bash
ADD_SUPPLIER_PRODUCTS.bat
```

This will:
1. Run the SQL file directly in MySQL
2. Add products to database
3. Show summary

### Method 3: Manual Browser
1. Copy `backend/add-supplier-products.php` to `C:\xampp\htdocs\styleup\backend\`
2. Open browser: `http://localhost/styleup/backend/add-supplier-products.php`
3. Wait for completion

## What Gets Added

### 📊 Product Summary
- **Total Products**: 32
- **Approved**: 25 (ready to edit/delete)
- **Pending**: 5 (waiting for admin approval)
- **Rejected**: 2 (for testing rejection flow)

### 📁 Categories (5 products each)

#### 1. Fashion (5 products)
- Vintage Denim Jacket - $89.99
- Silk Evening Dress - $199.99
- Leather Ankle Boots - $129.99
- Cashmere Sweater - $149.99
- Linen Summer Shirt - $59.99

#### 2. Accessories (5 products)
- Designer Leather Handbag - $249.99
- Silk Scarf Collection - $79.99
- Sterling Silver Necklace - $119.99
- Leather Belt Set - $69.99
- Sunglasses Collection - $89.99

#### 3. Home Decor (5 products)
- Ceramic Vase Set - $79.99
- Decorative Wall Mirror - $159.99
- Scented Candle Collection - $49.99
- Throw Pillow Set - $69.99
- Table Lamp Modern - $89.99

#### 4. Art (5 products)
- Abstract Canvas Painting - $299.99
- Landscape Photography Print - $149.99
- Watercolor Art Set - $199.99
- Sculpture Bronze Finish - $349.99
- Wall Art Gallery Set - $179.99

#### 5. Furniture (5 products)
- Velvet Accent Chair - $399.99
- Coffee Table Wood - $299.99
- Bookshelf Ladder Style - $179.99
- Ottoman Storage - $129.99
- Side Table Set - $149.99

### ⏳ Pending Products (5)
- Designer Wool Coat - $349.99
- Gold Watch Collection - $499.99
- Crystal Chandelier - $599.99
- Oil Painting Portrait - $799.99
- Leather Sofa Set - $1299.99

### ❌ Rejected Products (2)
- Basic T-Shirt - $19.99
- Plastic Jewelry - $9.99

## Product Features

### Each Product Includes:
- ✅ Product name
- ✅ Detailed description
- ✅ Price
- ✅ Stock quantity
- ✅ Category
- ✅ Approval status
- ✅ Product image (from Unsplash)
- ✅ Timestamps

### Product Images
All products have high-quality images from Unsplash:
- Fashion items: clothing, shoes, accessories
- Home decor: vases, mirrors, candles
- Art: paintings, sculptures, prints
- Furniture: chairs, tables, shelves

## Supplier Actions

### What Suppliers Can Do:

#### 1. View Products
- Login as supplier
- Go to "Products" tab
- See all products with status badges:
  - ✅ APPROVED (green)
  - ⏳ PENDING (yellow)
  - ❌ REJECTED (red)

#### 2. Edit Products
- Click edit button (pencil icon)
- Update any field:
  - Product name
  - Description
  - Price
  - Stock quantity
  - Category
  - Images
- Save changes
- Product status remains same

#### 3. Delete Products
- Click delete button (trash icon)
- Confirm deletion
- Product removed from database
- Cannot be recovered

#### 4. Update Stock
- Edit product
- Change stock quantity
- Save
- New stock reflected immediately

#### 5. Change Price
- Edit product
- Update price
- Save
- New price shown in shop (if approved)

## Testing Scenarios

### Scenario 1: Edit Approved Product
```
1. Login as supplier: supplier@styleup.com / supplier123
2. Go to Products tab
3. Find "Vintage Denim Jacket" (APPROVED)
4. Click edit button
5. Change price from $89.99 to $79.99
6. Save
7. Verify price updated
8. Check shop - new price visible
```

### Scenario 2: Delete Product
```
1. Login as supplier
2. Go to Products tab
3. Find "Linen Summer Shirt"
4. Click delete button
5. Confirm deletion
6. Product removed from list
7. Check shop - product no longer visible
```

### Scenario 3: Update Stock
```
1. Login as supplier
2. Go to Products tab
3. Find "Leather Ankle Boots"
4. Click edit
5. Change stock from 30 to 50
6. Save
7. Stock updated
8. Customers can order more
```

### Scenario 4: View Pending Products
```
1. Login as supplier
2. Go to Products tab
3. See 5 products with ⏳ PENDING badge
4. These are waiting for admin approval
5. Cannot edit until approved
6. Admin must approve/reject
```

### Scenario 5: View Rejected Products
```
1. Login as supplier
2. Go to Products tab
3. See 2 products with ❌ REJECTED badge
4. Can view rejection reason
5. Can edit and resubmit
6. Status changes to PENDING after resubmit
```

## Admin Actions

### What Admins Can Do:

#### 1. Approve Pending Products
```
1. Login as admin: admin@styleup.com / admin123
2. Go to "Pending Approval" tab
3. See 5 pending products
4. Click "Approve" button
5. Product status → APPROVED
6. Supplier gets notification
7. Product visible in shop
```

#### 2. Reject Products
```
1. Login as admin
2. Go to "Pending Approval" tab
3. Enter rejection reason: "Images are low quality"
4. Click "Reject" button
5. Product status → REJECTED
6. Supplier gets notification with reason
7. Product not visible in shop
```

## Database Structure

### products table
```sql
product_id INT PRIMARY KEY
supplier_id INT (links to supplier)
category_id INT (links to category)
product_name VARCHAR(255)
description TEXT
price DECIMAL(10,2)
stock_quantity INT
approval_status ENUM('PENDING','APPROVED','REJECTED')
status ENUM('ACTIVE','INACTIVE')
created_at TIMESTAMP
updated_at TIMESTAMP
```

### product_images table
```sql
image_id INT PRIMARY KEY
product_id INT (links to products)
image_url VARCHAR(500)
is_primary BOOLEAN
created_at TIMESTAMP
```

## API Endpoints

### Supplier Product Management
```
GET /api/supplier/products/get-all.php
- Get all products for logged-in supplier
- Returns: products with images and status

POST /api/supplier/products/create.php
- Create new product
- Status: PENDING (awaits admin approval)

PUT /api/supplier/products/update.php
- Update existing product
- Can update: name, description, price, stock, category

DELETE /api/supplier/products/delete.php
- Delete product
- Removes from database permanently
```

### Admin Product Management
```
GET /api/admin/products/get-pending.php
- Get all pending products
- Returns: products waiting for approval

POST /api/admin/products/approve.php
- Approve product
- Status: PENDING → APPROVED
- Sends notification to supplier

POST /api/admin/products/reject.php
- Reject product
- Status: PENDING → REJECTED
- Sends notification with reason
```

## Troubleshooting

### Products Not Showing
1. Check supplier is logged in
2. Verify products exist in database
3. Hard refresh browser (Ctrl + Shift + R)
4. Check browser console for errors

### Cannot Edit Product
1. Verify you're logged in as supplier
2. Check product belongs to your supplier account
3. Ensure you have edit permissions
4. Try logging out and back in

### Images Not Loading
1. Check internet connection (images from Unsplash)
2. Verify image URLs in database
3. Check browser console for CORS errors
4. Try different browser

### Script Fails to Run
1. Ensure MySQL is running
2. Check database exists: `style_up_db`
3. Verify supplier account exists
4. Check PHP error logs

## Files Created

### Scripts
- ✅ `add-supplier-products.sql` - SQL script
- ✅ `backend/add-supplier-products.php` - PHP script
- ✅ `ADD_SUPPLIER_PRODUCTS.bat` - SQL runner
- ✅ `RUN_ADD_PRODUCTS.bat` - PHP runner (easiest)

### Documentation
- ✅ `SUPPLIER_PRODUCTS_GUIDE.md` - This file

## Benefits

### For Suppliers
- ✅ Ready-to-use product catalog
- ✅ Can edit/update anytime
- ✅ Can delete unwanted products
- ✅ Realistic product data
- ✅ Professional images

### For Testing
- ✅ Test edit functionality
- ✅ Test delete functionality
- ✅ Test approval workflow
- ✅ Test rejection workflow
- ✅ Test notifications

### For Development
- ✅ Realistic data for UI testing
- ✅ Multiple product categories
- ✅ Various price ranges
- ✅ Different stock levels
- ✅ All approval statuses

## Next Steps

1. **Run the script**:
   ```bash
   RUN_ADD_PRODUCTS.bat
   ```

2. **Login as supplier**:
   - Email: `supplier@styleup.com`
   - Password: `supplier123`

3. **Test product management**:
   - View products
   - Edit a product
   - Delete a product
   - Check notifications

4. **Test admin approval**:
   - Login as admin
   - Approve pending products
   - Reject a product
   - Check supplier notifications

---

**Status**: ✅ Ready to use
**Last Updated**: January 31, 2026
