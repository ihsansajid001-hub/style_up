# Two-Tier Approval System - Visual Workflow

## Complete System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    STYLEUP APPROVAL SYSTEM                          │
│                                                                     │
│  Two-Tier Quality Control: Suppliers + Products                    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## TIER 1: Supplier Approval Workflow

```
┌──────────────┐
│   SUPPLIER   │
│  REGISTERS   │
└──────┬───────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Database: supplier table               │
│  ├─ approval_status = 'PENDING'         │
│  ├─ user_id linked to users table       │
│  └─ business_name, contact, etc.        │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Supplier tries to LOGIN                │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Auth.class.php checks:                 │
│  if (role === 'SUPPLIER' &&             │
│      approval_status !== 'APPROVED')    │
│  → BLOCK LOGIN ❌                        │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Error: "Supplier account pending       │
│          approval"                       │
└─────────────────────────────────────────┘


       Meanwhile...


┌─────────────────────────────────────────┐
│  ADMIN logs into dashboard              │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Navigates to:                          │
│  Pending Approval → Pending Suppliers   │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Sees list of pending suppliers:        │
│  ┌───────────────────────────────────┐  │
│  │ 📦 Test Supplier Business         │  │
│  │ ✉️  newsupplier@test.com          │  │
│  │ 📞 +1-555-1234                    │  │
│  │ 📅 Applied: Jan 31, 2026          │  │
│  │                                   │  │
│  │ [View] [✓ Approve] [✗ Reject]    │  │
│  └───────────────────────────────────┘  │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Admin clicks APPROVE                   │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Backend: update.php                    │
│  ├─ SET approval_status = 'APPROVED'    │
│  ├─ SET approved_at = NOW()             │
│  └─ INSERT notification:                │
│     "You have been accepted as          │
│      official supplier"                 │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Supplier can NOW LOGIN ✅               │
│  ├─ Full dashboard access               │
│  ├─ Can add products                    │
│  ├─ Can receive orders                  │
│  └─ Sees approval notification 🔔       │
└─────────────────────────────────────────┘
```

---

## TIER 2: Product Approval Workflow

```
┌──────────────────────────────────────────┐
│  APPROVED SUPPLIER                       │
│  adds new product                        │
└──────┬───────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Supplier Dashboard → Products Tab      │
│  Clicks "Add Product" button            │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Fills product form:                    │
│  ├─ Name: "Elegant Evening Dress"       │
│  ├─ Price: $50.00                       │
│  ├─ Category: Fashion                   │
│  ├─ Stock: 100                          │
│  └─ Image upload                        │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Backend: create.php                    │
│  ├─ INSERT INTO products                │
│  ├─ approval_status = 'PENDING'         │
│  ├─ status = 'INACTIVE'                 │
│  └─ INSERT notification to ADMIN:       │
│     "New product pending approval"      │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Product in supplier's list:            │
│  ┌───────────────────────────────────┐  │
│  │ Elegant Evening Dress             │  │
│  │ $50.00 | Stock: 100               │  │
│  │ ⏳ Pending Approval (yellow)      │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘


       Product NOT visible on website ❌


┌─────────────────────────────────────────┐
│  Customer browses shop                  │
│  → Cannot see "Elegant Evening Dress"   │
│  → Not in search results                │
│  → Not in category listings             │
└─────────────────────────────────────────┘


       Meanwhile...


┌─────────────────────────────────────────┐
│  ADMIN logs into dashboard              │
│  Sees notification: "New product        │
│  pending approval" 🔔                    │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Navigates to:                          │
│  Pending Approval → Pending Products    │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Sees list of pending products:         │
│  ┌───────────────────────────────────┐  │
│  │ 🖼️ [Product Image]                 │  │
│  │                                   │  │
│  │ Elegant Evening Dress             │  │
│  │ Beautiful evening dress perfect   │  │
│  │ for special occasions             │  │
│  │                                   │  │
│  │ 💰 Price: $50.00                  │  │
│  │ 📦 Stock: 100 units               │  │
│  │ 🏷️ Category: Fashion              │  │
│  │ 🏪 Supplier: Test Supplier        │  │
│  │ 📅 Submitted: Jan 31, 2026        │  │
│  │                                   │  │
│  │ [View] [✓ Approve] [✗ Reject]    │  │
│  └───────────────────────────────────┘  │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Admin reviews:                         │
│  ✓ Product meets quality standards      │
│  ✓ Follows company guidelines           │
│  ✓ Appropriate for platform             │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Admin clicks APPROVE                   │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Backend: approve.php                   │
│  ├─ SET approval_status = 'APPROVED'    │
│  ├─ SET status = 'ACTIVE'               │
│  ├─ SET approved_at = NOW()             │
│  └─ INSERT notification to SUPPLIER:    │
│     "Your product has been approved     │
│      and is now live!"                  │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Product NOW VISIBLE on website ✅       │
│  ├─ Appears in shop listings            │
│  ├─ Shows in search results             │
│  ├─ Visible in category pages           │
│  └─ Customers can purchase              │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Supplier sees notification 🔔           │
│  "Product Approved"                     │
│                                         │
│  Product status in dashboard:           │
│  ┌───────────────────────────────────┐  │
│  │ Elegant Evening Dress             │  │
│  │ $50.00 | Stock: 100               │  │
│  │ ✓ Approved (green)                │  │
│  │ 🟢 Active                          │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## Rejection Flows

### Supplier Rejection

```
┌─────────────────────────────────────────┐
│  Admin clicks REJECT on supplier        │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  SET approval_status = 'REJECTED'       │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Supplier CANNOT login ❌                │
│  Error: "Supplier account pending       │
│          approval"                       │
└─────────────────────────────────────────┘
```

### Product Rejection

```
┌─────────────────────────────────────────┐
│  Admin clicks REJECT on product         │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  SET approval_status = 'REJECTED'       │
│  SET status = 'INACTIVE'                │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Product stays HIDDEN from website ❌    │
│                                         │
│  Supplier sees in dashboard:            │
│  ┌───────────────────────────────────┐  │
│  │ Product Name                      │  │
│  │ ✗ Rejected (red)                  │  │
│  │ 🔴 Inactive                        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## Unapproved Supplier Restrictions

```
┌─────────────────────────────────────────┐
│  PENDING Supplier logs in               │
│  (if login block is bypassed for demo)  │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  Supplier Dashboard → Products Tab      │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  ⚠️ WARNING BANNER DISPLAYED:            │
│  ┌───────────────────────────────────┐  │
│  │ ⚠️ Supplier Approval Pending       │  │
│  │                                   │  │
│  │ You are not an official supplier  │  │
│  │ yet. You cannot add new products  │  │
│  │ until the admin accepts your      │  │
│  │ request. Please wait for admin    │  │
│  │ approval to access full supplier  │  │
│  │ features.                         │  │
│  └───────────────────────────────────┘  │
└──────┬──────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────┐
│  [🚫 Add Product] ← DISABLED BUTTON      │
│  (grayed out, cannot click)             │
└──────┬──────────────────────────────────┘
       │
       │ (if somehow clicked)
       ▼
┌─────────────────────────────────────────┐
│  ❌ Error Toast:                         │
│  "You must be an approved supplier      │
│   to add products. Please wait for      │
│   admin approval."                      │
└─────────────────────────────────────────┘
```

---

## Status Badge System

### Supplier Status
```
┌──────────────────────────────────────┐
│  PENDING   → 🟡 Yellow badge          │
│  APPROVED  → 🟢 Green badge           │
│  REJECTED  → 🔴 Red badge             │
└──────────────────────────────────────┘
```

### Product Status
```
┌──────────────────────────────────────┐
│  Approval Status:                    │
│  ├─ PENDING   → ⏳ Pending Approval   │
│  ├─ APPROVED  → ✓ Approved           │
│  └─ REJECTED  → ✗ Rejected           │
│                                      │
│  Visibility Status:                  │
│  ├─ ACTIVE    → 🟢 Active            │
│  ├─ INACTIVE  → 🔴 Inactive          │
│  └─ OUT_OF_STOCK → 📦 Out of Stock   │
└──────────────────────────────────────┘
```

---

## Notification Types

```
┌─────────────────────────────────────────┐
│  SUPPLIER_APPROVED                      │
│  ├─ To: Supplier                        │
│  ├─ Title: "Supplier Account Approved"  │
│  └─ Message: "Congratulations! You      │
│     have been accepted as an official   │
│     supplier..."                        │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  PRODUCT_APPROVED                       │
│  ├─ To: Supplier                        │
│  ├─ Title: "Product Approved"           │
│  └─ Message: "Your product [name] has   │
│     been approved and is now live!"     │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  PRODUCT_PENDING                        │
│  ├─ To: Admin                           │
│  ├─ Title: "New Product Pending"        │
│  └─ Message: "Supplier has added a new  │
│     product: [name]"                    │
└─────────────────────────────────────────┘
```

---

## Database State Transitions

### Supplier States
```
PENDING → APPROVED → (can add products, receive orders)
   ↓
REJECTED → (cannot login)
```

### Product States
```
PENDING + INACTIVE → (not visible)
   ↓
APPROVED + ACTIVE → (visible on website)
   ↓
REJECTED + INACTIVE → (not visible)
```

---

## Complete Flow Summary

```
┌─────────────────────────────────────────────────────────────┐
│                    COMPLETE WORKFLOW                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Supplier Registers → PENDING                            │
│  2. Login Blocked → "Pending approval"                      │
│  3. Admin Approves → Notification sent                      │
│  4. Supplier Logs In → Full access                          │
│  5. Adds Product → PENDING, not visible                     │
│  6. Admin Notified → Reviews product                        │
│  7. Admin Approves → Product goes live                      │
│  8. Supplier Notified → "Product approved"                  │
│  9. Customers See Product → Can purchase                    │
│                                                             │
│  Quality Control at EVERY step! ✅                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Points

✅ **Two-tier system**: Suppliers AND products need approval
✅ **Login blocked**: Unapproved suppliers cannot access system
✅ **Product hidden**: Unapproved products not visible on website
✅ **Notifications**: Real-time updates for all parties
✅ **Clear UI**: Status badges, warnings, disabled buttons
✅ **Admin control**: Full oversight of quality

---

This visual guide shows exactly how your approval system works from registration to final product visibility!
