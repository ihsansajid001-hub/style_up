# ✅ Product Approval Workflow - Complete Guide

## Overview
The product approval system ensures quality control. Suppliers can add products, but they must be approved by admin before appearing in the shop.

## Workflow Summary

```
┌─────────────────────────────────────────────────────────────┐
│              PRODUCT APPROVAL WORKFLOW                      │
└─────────────────────────────────────────────────────────────┘

STEP 1: SUPPLIER CREATES PRODUCT
│
├─ Supplier fills product form
├─ Adds images, price, description, etc.
├─ Clicks "Add Product"
│
└─ Product Status: PENDING ⏳
   ├─ Visible to: Supplier only
   ├─ Visible in shop: NO
   └─ Message: "Your product is pending admin approval"

STEP 2: ADMIN REVIEWS
│
├─ Admin sees "Pending Approval" section
├─ Views all PENDING products
├─ Reviews product details
│
└─ Admin Decision:
   ├─ APPROVE ✅ → Go to Step 3
   └─ REJECT ❌ → Product rejected

STEP 3: PRODUCT APPROVED
│
├─ Product Status: APPROVED ✅
├─ Notification sent to supplier
├─ Product now visible in shop
│
└─ Supplier sees:
   ├─ "Your product has been approved!"
   ├─ Product listed with APPROVED badge
   └─ Product appears in shop for customers
```

## Test Results

```
========================================
ALL TESTS PASSED! ✅
========================================

✓ Supplier can create products (PENDING)
✓ Supplier can see their PENDING products
✓ Admin can see all PENDING products
✓ Admin can approve products
✓ Product status changes to APPROVED
✓ Supplier can see APPROVED status
✓ APPROVED products visible in shop
✓ Notifications sent to supplier
```

## Database Structure

### Products Table
```sql
products
├─ product_id (INT) - Primary key
├─ product_name (VARCHAR)
├─ supplier_id (INT) - Links to supplier
├─ category_id (INT)
├─ price (DECIMAL)
├─ original_price (DECIMAL) - For discounts
├─ discount_percentage (DECIMAL)
├─ stock_quantity (INT)
├─ description (TEXT)
├─ status (ENUM) - ACTIVE, INACTIVE, OUT_OF_STOCK
├─ approval_status (ENUM) - PENDING, APPROVED, REJECTED ⭐
├─ sales_count (INT)
└─ created_at (TIMESTAMP)
```

### Approval Status Values
- **PENDING** ⏳ - Waiting for admin review
- **APPROVED** ✅ - Approved and visible in shop
- **REJECTED** ❌ - Rejected by admin

## For Suppliers

### Creating a Product

1. **Login as Supplier**
   - Email: supplier@styleup.com
   - Password: supplier123

2. **Navigate to Products**
   - Click "Products" in sidebar
   - Click "Add Product" button

3. **Fill Product Form**
   - Product Name *
   - Category * (active categories only)
   - Price *
   - Stock Quantity *
   - Description
   - Images
   - Colors & Sizes
   - Discount (optional)

4. **Submit**
   - Click "Add Product"
   - Product created with status: **PENDING**

### Viewing Your Products

**Product List Shows:**
```
┌────────────────────────────────────────────────────┐
│ YOUR PRODUCTS                                      │
├────────────────────────────────────────────────────┤
│                                                    │
│ Summer Dress                                       │
│ Status: ⏳ PENDING                                 │
│ Message: "Waiting for admin approval"             │
│                                                    │
│ Winter Coat                                        │
│ Status: ✅ APPROVED                                │
│ Message: "Product is live in shop!"               │
│                                                    │
│ Spring Jacket                                      │
│ Status: ❌ REJECTED                                │
│ Message: "Product was rejected"                   │
└────────────────────────────────────────────────────┘
```

### Product Status Indicators

| Status | Badge | Meaning | Visible in Shop? |
|--------|-------|---------|------------------|
| PENDING | ⏳ Orange | Waiting for admin | NO |
| APPROVED | ✅ Green | Approved by admin | YES |
| REJECTED | ❌ Red | Rejected by admin | NO |

### Notifications

Suppliers receive notifications when:
- ✅ Product is approved
- ❌ Product is rejected
- 📝 Admin requests changes

## For Admins

### Viewing Pending Products

1. **Login as Admin**
   - Email: admin@styleup.com
   - Password: admin123

2. **Navigate to Pending Approval**
   - Click "Pending Approval" in sidebar
   - See all products with PENDING status

3. **Review Product Details**
   ```
   ┌────────────────────────────────────────────────┐
   │ PENDING PRODUCTS                               │
   ├────────────────────────────────────────────────┤
   │                                                │
   │ Summer Dress                                   │
   │ Supplier: Style Up Official Store              │
   │ Email: supplier@styleup.com                    │
   │ Price: $100 (20% off → $80)                    │
   │ Stock: 50                                      │
   │ Category: Fashion                              │
   │                                                │
   │ [✅ Approve] [❌ Reject]                        │
   └────────────────────────────────────────────────┘
   ```

### Approving Products

1. **Review Product**
   - Check product details
   - Verify images
   - Check pricing
   - Verify description

2. **Click "Approve"**
   - Product status → APPROVED
   - Product visible in shop
   - Supplier notified

3. **Result**
   - Product appears in shop
   - Supplier receives notification
   - Product removed from pending list

### Rejecting Products

1. **Click "Reject"**
   - Product status → REJECTED
   - Product NOT visible in shop
   - Supplier notified

2. **Add Rejection Reason** (optional)
   - Explain why rejected
   - Supplier can see reason
   - Supplier can fix and resubmit

## API Endpoints

### Supplier Endpoints

#### Get All Supplier Products
```http
GET /api/supplier/products/get-all.php
Authorization: Bearer {supplier_token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Summer Dress",
      "price": 80.00,
      "original_price": 100.00,
      "discount_percentage": 20,
      "stock": 50,
      "approval_status": "PENDING",
      "category": "Fashion"
    }
  ]
}
```

#### Create Product
```http
POST /api/supplier/products/create.php
Authorization: Bearer {supplier_token}

Body:
{
  "name": "Summer Dress",
  "category_id": 1,
  "price": 100,
  "quantity": 50,
  "description": "Beautiful dress",
  "discountPercentage": 20
}

Response:
{
  "success": true,
  "data": {
    "id": 52,
    "approval_status": "PENDING"
  },
  "message": "Product created successfully and pending approval"
}
```

### Admin Endpoints

#### Get Pending Products
```http
GET /api/admin/products/get-pending.php
Authorization: Bearer {admin_token}

Response:
{
  "success": true,
  "data": [
    {
      "id": 52,
      "name": "Summer Dress",
      "price": 80.00,
      "approval_status": "PENDING",
      "supplier_name": "Style Up Official Store",
      "supplier_email": "supplier@styleup.com"
    }
  ]
}
```

#### Approve Product
```http
POST /api/admin/products/approve.php
Authorization: Bearer {admin_token}

Body:
{
  "product_id": 52
}

Response:
{
  "success": true,
  "data": {
    "product_id": 52,
    "status": "APPROVED"
  },
  "message": "Product approved successfully"
}
```

#### Reject Product
```http
POST /api/admin/products/reject.php
Authorization: Bearer {admin_token}

Body:
{
  "product_id": 52,
  "reason": "Images are low quality"
}

Response:
{
  "success": true,
  "data": {
    "product_id": 52,
    "status": "REJECTED"
  },
  "message": "Product rejected successfully"
}
```

## Testing

### Run Workflow Test
```bash
php backend/test-approval-workflow.php
```

### Expected Output
```
✅ WORKFLOW VERIFIED:

1. SUPPLIER CREATES PRODUCT
   └─ Product status: PENDING
   └─ Supplier can see: YES
   └─ Visible in shop: NO

2. ADMIN REVIEWS PENDING PRODUCTS
   └─ Admin can see: YES
   └─ Shows supplier info: YES

3. ADMIN APPROVES PRODUCT
   └─ Product status: APPROVED
   └─ Supplier notified: YES (via notification)

4. PRODUCT NOW VISIBLE
   └─ Visible in shop: YES
   └─ Supplier can see: YES
   └─ Status shown: APPROVED
```

## Frontend Implementation

### Supplier Dashboard - Product List

```typescript
// Show approval status badge
{product.approval_status === 'PENDING' && (
  <span className="px-2 py-1 rounded-full bg-orange-500/10 text-orange-600">
    ⏳ Pending Approval
  </span>
)}

{product.approval_status === 'APPROVED' && (
  <span className="px-2 py-1 rounded-full bg-green-500/10 text-green-600">
    ✅ Approved
  </span>
)}

{product.approval_status === 'REJECTED' && (
  <span className="px-2 py-1 rounded-full bg-red-500/10 text-red-600">
    ❌ Rejected
  </span>
)}
```

### Admin Dashboard - Pending Approval

```typescript
// Fetch pending products
const pendingProducts = await fetch('/api/admin/products/get-pending.php', {
  headers: {
    'Authorization': `Bearer ${adminToken}`
  }
});

// Approve product
const approveProduct = async (productId) => {
  await fetch('/api/admin/products/approve.php', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ product_id: productId })
  });
};
```

## Key Features

### ✅ What Works

1. **Supplier Side:**
   - ✓ Create products (auto-set to PENDING)
   - ✓ View all their products
   - ✓ See approval status for each product
   - ✓ Receive notifications when approved/rejected
   - ✓ Only see their own products

2. **Admin Side:**
   - ✓ View all pending products
   - ✓ See supplier information
   - ✓ Approve products
   - ✓ Reject products
   - ✓ Send notifications to suppliers
   - ✓ View all products (all suppliers)

3. **Shop/Customer Side:**
   - ✓ Only see APPROVED products
   - ✓ PENDING products hidden
   - ✓ REJECTED products hidden

## Security

- ✅ Suppliers can only see their own products
- ✅ Suppliers cannot approve their own products
- ✅ Only admins can approve/reject
- ✅ Token-based authentication
- ✅ Role-based access control

## Troubleshooting

### Supplier can't see their products
**Solution**: Check if supplier_id is correctly linked to user_id

### Admin can't see pending products
**Solution**: Verify approval_status column exists and has PENDING value

### Products not appearing in shop
**Solution**: Ensure approval_status is APPROVED, not just PENDING

### Notifications not working
**Solution**: Check notifications table and user_id mapping

## Files Modified

### Backend
- `backend/api/supplier/products/create.php` - Sets PENDING status
- `backend/api/supplier/products/get-all.php` - Returns supplier's products with status
- `backend/api/admin/products/get-pending.php` - Returns PENDING products
- `backend/api/admin/products/approve.php` - Approves products
- `backend/api/admin/products/reject.php` - Rejects products

### Frontend
- `frontend/components/SupplierDashboard.tsx` - Shows approval status
- `frontend/components/admin/PendingApproval.tsx` - Admin approval interface
- `frontend/components/admin/ProductManagement.tsx` - Shows all products

### Tests
- `backend/test-approval-workflow.php` - Complete workflow test

---

**Status**: ✅ FULLY FUNCTIONAL
**Test Results**: ✅ ALL TESTS PASSED
**Ready for Production**: YES
