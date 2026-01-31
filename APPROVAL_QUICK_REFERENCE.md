# Approval System - Quick Reference Card

## 🎯 System Purpose
Maintain quality control by requiring admin approval for:
1. **New suppliers** before they can operate
2. **New products** before they appear on website

---

## 📋 Quick Facts

| Aspect | Details |
|--------|---------|
| **Supplier Default Status** | PENDING |
| **Product Default Status** | PENDING + INACTIVE |
| **Login Requirement** | Supplier must be APPROVED |
| **Product Visibility** | Product must be APPROVED + ACTIVE |
| **Notification System** | ✅ Enabled |
| **Admin Dashboard** | Pending Approval section |

---

## 🔐 Access Control

### Unapproved Supplier (PENDING)
- ❌ Cannot login
- ❌ Cannot add products
- ❌ Cannot receive orders
- ✅ Data stored in database

### Approved Supplier (APPROVED)
- ✅ Can login
- ✅ Can add products (go to pending)
- ✅ Can receive orders
- ✅ Full dashboard access

---

## 📦 Product Visibility

### Pending Product
- ❌ NOT visible on website
- ❌ NOT in search results
- ❌ NOT in category listings
- ✅ Visible to supplier (with badge)
- ✅ Visible to admin (pending list)

### Approved Product
- ✅ Visible on website
- ✅ In search results
- ✅ In category listings
- ✅ Customers can purchase

---

## 🎨 Status Badges

### Supplier
```
🟡 PENDING   - Awaiting admin approval
🟢 APPROVED  - Can operate fully
🔴 REJECTED  - Cannot login
```

### Product
```
⏳ Pending Approval - Yellow badge
✓ Approved         - Green badge
✗ Rejected         - Red badge
```

---

## 🔔 Notifications

| Event | Recipient | Type | Message |
|-------|-----------|------|---------|
| Supplier Approved | Supplier | SUPPLIER_APPROVED | "You have been accepted as official supplier" |
| Product Created | Admin | PRODUCT_PENDING | "New product pending approval" |
| Product Approved | Supplier | PRODUCT_APPROVED | "Your product has been approved" |

---

## 🛠️ Admin Actions

### Pending Suppliers Tab
1. View supplier details
2. Click **Approve** → Supplier can login
3. Click **Reject** → Supplier blocked

### Pending Products Tab
1. View product details (image, price, description)
2. Check if meets guidelines
3. Click **Approve** → Product goes live
4. Click **Reject** → Product stays hidden

---

## 🗄️ Database Fields

### Supplier Table
```sql
approval_status ENUM('PENDING', 'APPROVED', 'REJECTED')
approved_by INT NULL
approved_at TIMESTAMP NULL
```

### Products Table
```sql
approval_status ENUM('PENDING', 'APPROVED', 'REJECTED')
status ENUM('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK')
approved_by INT NULL
approved_at TIMESTAMP NULL
```

---

## 🔍 Quick Checks

### Is supplier approved?
```sql
SELECT approval_status FROM supplier WHERE user_id = ?
-- Should be 'APPROVED' for login
```

### Is product visible?
```sql
SELECT approval_status, status FROM products WHERE product_id = ?
-- Should be 'APPROVED' AND 'ACTIVE'
```

### Count pending items
```sql
-- Pending suppliers
SELECT COUNT(*) FROM supplier WHERE approval_status = 'PENDING';

-- Pending products
SELECT COUNT(*) FROM products WHERE approval_status = 'PENDING';
```

---

## 🚀 Quick Test

1. **Register supplier** → Check PENDING in DB
2. **Try login** → Should be blocked
3. **Admin approve** → Check notification
4. **Login success** → Access dashboard
5. **Add product** → Check PENDING in DB
6. **Check website** → Product NOT visible
7. **Admin approve** → Check notification
8. **Check website** → Product NOW visible

---

## 📱 UI Elements

### Supplier Dashboard (Unapproved)
```
⚠️ [Warning Banner]
   "You are not an official supplier yet..."

[🚫 Add Product] ← Disabled button
```

### Supplier Dashboard (Approved)
```
[✅ Add Product] ← Enabled button

Product List:
├─ ⏳ Pending Approval (yellow)
├─ ✓ Approved (green)
└─ ✗ Rejected (red)
```

### Admin Dashboard
```
Pending Approval
├─ 📦 Pending Suppliers (3)
└─ 📦 Pending Products (5)
```

---

## 🔗 Key Files

### Backend
- `backend/includes/Auth.class.php` - Login check
- `backend/api/admin/suppliers/update.php` - Approve supplier
- `backend/api/admin/products/approve.php` - Approve product
- `backend/api/supplier/products/create.php` - Create product

### Frontend
- `frontend/lib/auth-context.tsx` - User data with approval status
- `frontend/components/SupplierDashboard.tsx` - Approval check & UI
- `frontend/components/admin/PendingApproval.tsx` - Admin interface

---

## ⚡ Common Issues

### Supplier can login even though PENDING
**Fix:** Check Auth.class.php line 120 - should block PENDING

### Product visible even though PENDING
**Fix:** Check get-all.php - should filter by APPROVED

### Add Product button not disabled
**Fix:** Clear cache, re-login to get updated user data

### Notifications not showing
**Fix:** Check notifications table exists and has data

---

## 📞 Admin Credentials

```
Email: admin@styleup.com
Password: admin123
```

Navigate to: **Admin Dashboard → Pending Approval**

---

## ✅ Success Checklist

- [ ] Supplier registration creates PENDING status
- [ ] PENDING supplier cannot login
- [ ] Admin can approve supplier
- [ ] Supplier receives notification
- [ ] APPROVED supplier can login
- [ ] Product creation sets PENDING status
- [ ] PENDING product not visible on website
- [ ] Admin can approve product
- [ ] Supplier receives notification
- [ ] APPROVED product visible on website
- [ ] UI shows correct status badges
- [ ] Warning banner for unapproved suppliers
- [ ] Add Product button disabled when needed

---

## 📚 Full Documentation

- **APPROVAL_WORKFLOW_COMPLETE.md** - Complete implementation details
- **APPROVAL_WORKFLOW_DIAGRAM.md** - Visual flowcharts
- **TEST_APPROVAL_WORKFLOW.md** - Testing procedures
- **APPROVAL_SYSTEM_SUMMARY.md** - Overview and summary

---

## 🎉 System Status

✅ **FULLY IMPLEMENTED AND READY TO USE**

Your two-tier approval system is complete with:
- Supplier approval workflow
- Product approval workflow
- Notifications
- UI warnings and badges
- Admin dashboard interface
- Database schema
- Security checks

Test it out and enjoy your quality-controlled marketplace!
