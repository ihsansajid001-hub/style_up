# Testing the Two-Tier Approval Workflow

## Prerequisites
- Backend server running (XAMPP/Apache)
- Frontend dev server running
- Database properly set up
- Admin account exists

---

## TEST 1: Supplier Registration & Approval

### Step 1: Register as New Supplier
1. Go to the website homepage
2. Click "Register" or "Sign Up"
3. Fill in the form:
   - Email: `newsupplier@test.com`
   - Password: `password123`
   - Name: `Test Supplier Business`
   - Account Type: **Supplier**
4. Click "Register"

**Expected Result:**
- ✅ Account created successfully
- ✅ Redirected to login page (or auto-logged in)

### Step 2: Try to Login as Unapproved Supplier
1. If not auto-logged in, login with:
   - Email: `newsupplier@test.com`
   - Password: `password123`

**Expected Result:**
- ❌ Login should be **BLOCKED**
- ❌ Error message: "Supplier account pending approval"

### Step 3: Verify Database Status
Run this SQL query:
```sql
SELECT 
    u.email, 
    u.role, 
    s.business_name, 
    s.approval_status 
FROM users u
JOIN supplier s ON u.user_id = s.user_id
WHERE u.email = 'newsupplier@test.com';
```

**Expected Result:**
```
email: newsupplier@test.com
role: SUPPLIER
business_name: Test Supplier Business
approval_status: PENDING
```

### Step 4: Admin Approves Supplier
1. Login as admin:
   - Email: `admin@styleup.com`
   - Password: `admin123`
2. Navigate to **Pending Approval** section
3. Click **Pending Suppliers** tab
4. Find "Test Supplier Business"
5. Click **View** to see details
6. Click **Approve** button

**Expected Result:**
- ✅ Success message: "Supplier approved successfully"
- ✅ Supplier disappears from pending list
- ✅ Notification created for supplier

### Step 5: Verify Notification in Database
```sql
SELECT * FROM notifications 
WHERE user_id = (
    SELECT user_id FROM users WHERE email = 'newsupplier@test.com'
)
ORDER BY created_at DESC LIMIT 1;
```

**Expected Result:**
```
type: SUPPLIER_APPROVED
title: Supplier Account Approved
message: Congratulations! You have been accepted as an official supplier...
is_read: 0
```

### Step 6: Login as Approved Supplier
1. Logout from admin
2. Login as supplier:
   - Email: `newsupplier@test.com`
   - Password: `password123`

**Expected Result:**
- ✅ Login **SUCCESSFUL**
- ✅ Redirected to Supplier Dashboard
- ✅ Can see notification bell with unread notification
- ✅ Full access to supplier features

### Step 7: Check Supplier Dashboard
1. Click on notification bell
2. Should see "Supplier Account Approved" notification
3. Navigate to **Products** tab

**Expected Result:**
- ✅ No warning banner about pending approval
- ✅ "Add Product" button is **ENABLED**
- ✅ Can click to add products

---

## TEST 2: Product Creation & Approval

### Step 1: Create New Product (Approved Supplier)
1. In Supplier Dashboard, go to **Products** tab
2. Click **Add Product** button
3. Fill in product details:
   - Name: `Test Fashion Item`
   - Description: `A beautiful test product`
   - Price: `49.99`
   - Category: `Fashion`
   - Stock: `100`
   - Upload an image (optional)
4. Click **Create Product**

**Expected Result:**
- ✅ Success message: "Product created successfully and pending approval"
- ✅ Product appears in supplier's product list
- ✅ Product has **yellow "Pending Approval"** badge

### Step 2: Verify Product is NOT Visible on Website
1. Logout from supplier account
2. Go to website homepage
3. Navigate to Shop or Fashion category
4. Search for "Test Fashion Item"

**Expected Result:**
- ❌ Product **NOT visible** on website
- ❌ Cannot be found in search
- ❌ Not in category listings

### Step 3: Verify Database Status
```sql
SELECT 
    product_id,
    product_name,
    status,
    approval_status
FROM products
WHERE product_name = 'Test Fashion Item';
```

**Expected Result:**
```
product_name: Test Fashion Item
status: INACTIVE (or ACTIVE)
approval_status: PENDING
```

### Step 4: Admin Reviews Product
1. Login as admin
2. Navigate to **Pending Approval** section
3. Click **Pending Products** tab
4. Find "Test Fashion Item"
5. Click **View** to see full details:
   - Product image
   - Name, description
   - Price, stock
   - Category
   - Supplier name

**Expected Result:**
- ✅ Product visible in pending list
- ✅ All details displayed correctly
- ✅ Can see supplier who created it

### Step 5: Admin Approves Product
1. Click **Approve** button

**Expected Result:**
- ✅ Success message: "Product approved successfully"
- ✅ Product disappears from pending list
- ✅ Notification created for supplier

### Step 6: Verify Product is NOW Visible on Website
1. Logout from admin
2. Go to website homepage
3. Navigate to Shop or Fashion category
4. Search for "Test Fashion Item"

**Expected Result:**
- ✅ Product **NOW VISIBLE** on website
- ✅ Can be found in search
- ✅ Appears in category listings
- ✅ Customers can add to cart and purchase

### Step 7: Supplier Sees Approval Notification
1. Login as supplier
2. Click notification bell

**Expected Result:**
- ✅ New notification: "Product Approved"
- ✅ Message: "Your product 'Test Fashion Item' has been approved and is now live!"

### Step 8: Check Product Status in Supplier Dashboard
1. Go to **Products** tab
2. Find "Test Fashion Item"

**Expected Result:**
- ✅ Product has **green "✓ Approved"** badge
- ✅ Status shows as Active

---

## TEST 3: Product Rejection

### Step 1: Create Another Product
1. As approved supplier, create another product:
   - Name: `Inappropriate Product`
   - Price: `99.99`
   - Category: `Fashion`

### Step 2: Admin Rejects Product
1. Login as admin
2. Go to **Pending Approval** → **Pending Products**
3. Find "Inappropriate Product"
4. Click **Reject** button
5. Confirm rejection

**Expected Result:**
- ✅ Success message: "Product rejected"
- ✅ Product disappears from pending list

### Step 3: Verify Product Status
1. Login as supplier
2. Go to **Products** tab
3. Find "Inappropriate Product"

**Expected Result:**
- ✅ Product has **red "✗ Rejected"** badge
- ❌ Product NOT visible on website
- ❌ Status shows as Inactive

---

## TEST 4: Unapproved Supplier Cannot Add Products

### Step 1: Register Another Supplier
1. Register new supplier:
   - Email: `pending@test.com`
   - Password: `password123`
   - Name: `Pending Supplier`

### Step 2: Manually Approve in Database (Workaround)
Since login is blocked, we need to temporarily approve to test the UI:

```sql
UPDATE supplier 
SET approval_status = 'PENDING' 
WHERE user_id = (SELECT user_id FROM users WHERE email = 'pending@test.com');

-- Also update to allow login for testing
UPDATE supplier 
SET approval_status = 'APPROVED' 
WHERE user_id = (SELECT user_id FROM users WHERE email = 'pending@test.com');
```

Then immediately set back to PENDING:
```sql
UPDATE supplier 
SET approval_status = 'PENDING' 
WHERE user_id = (SELECT user_id FROM users WHERE email = 'pending@test.com');
```

**Alternative:** Modify Auth.class.php temporarily to allow PENDING suppliers to login for testing.

### Step 3: Check Supplier Dashboard
1. Login as pending supplier
2. Go to **Products** tab

**Expected Result:**
- ✅ **Yellow warning banner** displayed:
  - "Supplier Approval Pending"
  - "You are not an official supplier yet..."
- ✅ "Add Product" button is **DISABLED** (grayed out)
- ✅ Clicking button shows error toast

---

## TEST 5: Supplier Rejection

### Step 1: Admin Rejects Supplier
1. Login as admin
2. Go to **Pending Approval** → **Pending Suppliers**
3. Find a pending supplier
4. Click **Reject** button
5. Confirm rejection

**Expected Result:**
- ✅ Success message: "Supplier rejected"
- ✅ Supplier disappears from pending list

### Step 2: Try to Login as Rejected Supplier
1. Logout from admin
2. Try to login with rejected supplier credentials

**Expected Result:**
- ❌ Login **BLOCKED**
- ❌ Error message: "Supplier account pending approval" (or similar)

---

## TROUBLESHOOTING

### Issue: Supplier can login even though PENDING
**Solution:** Check Auth.class.php line 120:
```php
if ($user['role'] === 'SUPPLIER' && $user['approval_status'] !== 'APPROVED') {
    return ['success' => false, 'message' => 'Supplier account pending approval'];
}
```

### Issue: Product visible on website even though PENDING
**Solution:** Check products/get-all.php - should filter:
```php
WHERE approval_status = 'APPROVED' AND status = 'ACTIVE'
```

### Issue: Notifications not appearing
**Solution:** Check notifications table exists and has correct structure:
```sql
CREATE TABLE IF NOT EXISTS notifications (
    notification_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type VARCHAR(50),
    title VARCHAR(255),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

### Issue: Add Product button not disabled
**Solution:** Clear browser cache and localStorage, then login again to get updated user data with approval_status.

---

## VERIFICATION CHECKLIST

### Supplier Approval
- [ ] New supplier registration creates PENDING status
- [ ] PENDING supplier cannot login
- [ ] Admin can see pending supplier in dashboard
- [ ] Admin can approve supplier
- [ ] Supplier receives approval notification
- [ ] APPROVED supplier can login
- [ ] APPROVED supplier can add products

### Product Approval
- [ ] New product created with PENDING status
- [ ] PENDING product not visible on website
- [ ] Admin can see pending product
- [ ] Admin can approve product
- [ ] Supplier receives approval notification
- [ ] APPROVED product visible on website
- [ ] Product has correct status badges in supplier dashboard

### Rejection Flow
- [ ] Admin can reject supplier
- [ ] REJECTED supplier cannot login
- [ ] Admin can reject product
- [ ] REJECTED product stays inactive
- [ ] REJECTED product not visible on website

### UI/UX
- [ ] Warning banner shows for unapproved suppliers
- [ ] Add Product button disabled for unapproved suppliers
- [ ] Approval status badges display correctly
- [ ] Notifications work properly
- [ ] Error messages are clear and helpful

---

## SUCCESS CRITERIA

All tests pass when:
1. ✅ Suppliers must be approved before they can login
2. ✅ Approved suppliers can add products
3. ✅ Products must be approved before appearing on website
4. ✅ Notifications sent on approval
5. ✅ UI clearly shows approval status
6. ✅ Unapproved suppliers blocked from adding products

---

## NEXT STEPS

After all tests pass:
1. Test with real image uploads
2. Test with multiple suppliers simultaneously
3. Test notification system thoroughly
4. Add email notifications (optional enhancement)
5. Add rejection reason field (optional enhancement)
