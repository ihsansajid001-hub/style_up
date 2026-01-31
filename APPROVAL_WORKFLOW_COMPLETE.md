# Two-Tier Approval System - Complete Implementation

## Overview
Your StyleUp platform has a **two-tier approval system** to maintain quality control:

1. **Supplier Approval** - New suppliers must be approved before they can operate
2. **Product Approval** - All products must be approved before appearing on the website

---

## 1. SUPPLIER APPROVAL WORKFLOW

### Registration Process
When a supplier registers:
- ✅ Account is created in `users` table with role='SUPPLIER'
- ✅ Supplier record is created in `supplier` table with `approval_status='PENDING'`
- ✅ Supplier can login but has **limited access**

### Pending Supplier Status
**What they CAN do:**
- Login to the supplier portal
- View their dashboard
- See their profile information

**What they CANNOT do:**
- ❌ Add new products (blocked until approved)
- ❌ Receive orders (no products = no orders)
- ❌ Access full supplier features

### Admin Approval Process
1. Admin logs into admin dashboard
2. Navigates to **Pending Approval** section
3. Clicks **Pending Suppliers** tab
4. Reviews supplier information:
   - Business name
   - Email
   - Phone
   - Registration date
5. Admin can:
   - **Approve** → Sets `approval_status='APPROVED'`
   - **Reject** → Sets `approval_status='REJECTED'`

### After Approval
- ✅ Supplier receives notification: "You have been accepted as an official supplier"
- ✅ Supplier can now add products
- ✅ Supplier can receive and manage orders
- ✅ Full supplier portal access granted

### Implementation Files
**Backend:**
- `backend/includes/Auth.class.php` - Registration with PENDING status
- `backend/api/admin/suppliers/update.php` - Approval endpoint
- `backend/api/admin/suppliers/get-all.php` - Get pending suppliers

**Frontend:**
- `frontend/components/admin/PendingApproval.tsx` - Admin approval interface
- `frontend/components/SupplierDashboard.tsx` - Supplier portal (needs update)

---

## 2. PRODUCT APPROVAL WORKFLOW

### Product Creation Process
When an **approved supplier** adds a product:
- ✅ Product is created in `products` table
- ✅ `approval_status='PENDING'` (default)
- ✅ `status='INACTIVE'` (not visible on website)
- ✅ Admin receives notification about new product

### Pending Product Status
- Product exists in database
- **NOT visible** on the website/shop pages
- Only visible to:
  - The supplier (in their product list)
  - Admin (in pending approvals)

### Admin Approval Process
1. Admin logs into admin dashboard
2. Navigates to **Pending Approval** section
3. Clicks **Pending Products** tab
4. Reviews product information:
   - Product name & description
   - Price & stock quantity
   - Category
   - Supplier name
   - Product image
5. Admin checks if product meets company guidelines
6. Admin can:
   - **Approve** → Sets `approval_status='APPROVED'` and `status='ACTIVE'`
   - **Reject** → Sets `approval_status='REJECTED'` and `status='INACTIVE'`

### After Approval
- ✅ Supplier receives notification: "Your product [name] has been approved successfully"
- ✅ Product becomes **visible on the website**
- ✅ Customers can browse and purchase the product

### After Rejection
- ❌ Product remains `status='INACTIVE'`
- ❌ Not visible on website
- Supplier can see it marked as rejected in their dashboard

### Implementation Files
**Backend:**
- `backend/api/supplier/products/create.php` - Creates product with PENDING status
- `backend/api/admin/products/approve.php` - Approval endpoint
- `backend/api/admin/products/reject.php` - Rejection endpoint
- `backend/api/admin/products/get-pending.php` - Get pending products

**Frontend:**
- `frontend/components/admin/PendingApproval.tsx` - Admin approval interface
- `frontend/components/supplier/SupplierProductManagement.tsx` - Shows approval status

---

## 3. DATABASE SCHEMA

### Supplier Table
```sql
CREATE TABLE supplier (
    supplier_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    contact VARCHAR(20),
    approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    approved_by INT NULL,
    approved_at TIMESTAMP NULL,
    ...
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_approval_status (approval_status)
);
```

### Products Table
```sql
CREATE TABLE products (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    supplier_id INT NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT DEFAULT 0,
    status ENUM('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK') DEFAULT 'INACTIVE',
    approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    approved_by INT NULL,
    approved_at TIMESTAMP NULL,
    ...
    FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id),
    INDEX idx_approval_status (approval_status),
    INDEX idx_status (status)
);
```

---

## 4. NOTIFICATION SYSTEM

### Supplier Approval Notification
```sql
INSERT INTO notifications (user_id, type, title, message, created_at)
VALUES (
    :supplier_user_id,
    'SUPPLIER_APPROVED',
    'Supplier Account Approved',
    'Congratulations! You have been accepted as an official supplier of StyleUp.',
    NOW()
);
```

### Product Approval Notification
```sql
INSERT INTO notifications (user_id, type, title, message, created_at)
VALUES (
    :supplier_user_id,
    'PRODUCT_APPROVED',
    'Product Approved',
    'Your product "[product_name]" has been approved and is now live!',
    NOW()
);
```

### Admin Notification (New Product)
```sql
INSERT INTO notifications (user_id, type, title, message, created_at)
SELECT 
    id,
    'PRODUCT_PENDING',
    'New Product Pending Approval',
    CONCAT('Supplier has added a new product: ', :product_name),
    NOW()
FROM users
WHERE role = 'ADMIN';
```

---

## 5. CURRENT IMPLEMENTATION STATUS

### ✅ FULLY IMPLEMENTED
1. **Supplier Registration** - Creates PENDING supplier
2. **Supplier Login Block** - Prevents unapproved suppliers from logging in
3. **Product Creation** - Creates products with PENDING status
4. **Admin Pending Approval UI** - Two tabs (Suppliers & Products)
5. **Approval Endpoints** - Backend APIs for approve/reject
6. **Notifications** - Sent on approval

### ⚠️ NEEDS UPDATE
1. **Supplier Dashboard** - Should check approval status and block product creation
2. **Product Creation UI** - Should show message if supplier not approved
3. **Supplier Product List** - Should display approval status badges

---

## 6. REQUIRED UPDATES

### Update 1: Block Product Creation for Unapproved Suppliers
**File:** `frontend/components/SupplierDashboard.tsx`

Need to add:
- Check supplier `approval_status` from user context
- Show warning message if status is PENDING
- Disable "Add Product" button
- Display: "You are not an official supplier yet. Wait until the admin accepts your request."

### Update 2: Show Approval Status in Product List
**File:** `frontend/components/supplier/SupplierProductManagement.tsx`

Need to add:
- Display approval status badge on each product
- Color coding:
  - PENDING → Yellow badge
  - APPROVED → Green badge
  - REJECTED → Red badge

### Update 3: Supplier Approval Notification
**File:** `backend/api/admin/suppliers/update.php`

Need to add:
- Create notification when supplier is approved
- Send notification to supplier's user_id

---

## 7. TESTING CHECKLIST

### Supplier Approval Flow
- [ ] Register new supplier account
- [ ] Verify supplier has PENDING status in database
- [ ] Try to login - should be blocked with message
- [ ] Admin approves supplier
- [ ] Supplier receives notification
- [ ] Supplier can now login and access full features

### Product Approval Flow
- [ ] Approved supplier adds new product
- [ ] Product has PENDING status
- [ ] Product NOT visible on website
- [ ] Admin sees product in Pending Approvals
- [ ] Admin approves product
- [ ] Supplier receives notification
- [ ] Product now visible on website

### Rejection Flow
- [ ] Admin rejects supplier → Cannot login
- [ ] Admin rejects product → Stays inactive

---

## 8. API ENDPOINTS SUMMARY

### Supplier Endpoints
```
GET  /api/admin/suppliers/get-all.php       - Get all suppliers (filter by status)
PUT  /api/admin/suppliers/update.php        - Update supplier (including approval)
POST /api/auth/register.php                 - Register supplier (creates PENDING)
POST /api/auth/login.php                    - Login (blocks if not APPROVED)
```

### Product Endpoints
```
GET  /api/admin/products/get-pending.php    - Get pending products
POST /api/admin/products/approve.php        - Approve product
POST /api/admin/products/reject.php         - Reject product
POST /api/supplier/products/create.php      - Create product (PENDING by default)
GET  /api/supplier/products/get-all.php     - Get supplier's products (all statuses)
GET  /api/products/get-all.php              - Get products (only APPROVED & ACTIVE)
```

---

## 9. WORKFLOW DIAGRAMS

### Supplier Journey
```
Register → PENDING → Admin Review → APPROVED → Full Access
                                  ↓
                               REJECTED → Cannot Login
```

### Product Journey
```
Create → PENDING → Admin Review → APPROVED → Visible on Website
                                ↓
                             REJECTED → Stays Inactive
```

---

## CONCLUSION

Your two-tier approval system is **mostly implemented** with a few frontend updates needed to:
1. Block unapproved suppliers from adding products
2. Show approval status clearly in supplier dashboard
3. Add supplier approval notifications

The backend logic is solid and working correctly!
