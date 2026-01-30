# 🔐 LOGIN CREDENTIALS

## All Test Accounts for Style Up

---

## 👤 Customer Account (Test User)

**Email:** `customer@styleup.com`  
**Password:** `customer123`  
**Role:** Customer  
**Login URL:** http://localhost:5174/login

**Can Access:**
- Browse products
- Add to cart
- Place orders
- Track orders
- Manage wishlist
- View profile
- Order history

**Sample Data:**
- Has 4 sample orders with different statuses:
  - 1 PENDING order 🟡
  - 1 PROCESSING order 🔵
  - 1 SHIPPED order 🟣
  - 1 DELIVERED order 🟢

**To Create:** Run `CREATE_SAMPLE_ORDERS.bat`

---

## 🏪 Supplier Account

**Email:** `supplier@styleup.com`  
**Password:** `sup12345`  
**Role:** Supplier  
**Login URL:** http://localhost:5174/login

**Can Access:**
- Supplier dashboard
- Product management
- Order management
- View analytics
- Manage inventory
- Update order status

---

## 👨‍💼 Admin Account

**Email:** `admin1@styleup.com`  
**Password:** `admin123`  
**Role:** Admin  
**Login URL:** http://localhost:5174/admin

**Can Access:**
- Admin dashboard
- User management
- Product management
- Supplier management
- Order management
- Analytics
- System settings

---

## 📦 Quick Setup

### Create Customer with Sample Orders
```
Double-click: CREATE_SAMPLE_ORDERS.bat
```

This creates:
- ✅ Customer account (customer@styleup.com)
- ✅ Shopping cart
- ✅ Default shipping address
- ✅ 4 sample orders (PENDING, PROCESSING, SHIPPED, DELIVERED)
- ✅ Notifications for each order

---

## 📝 All Credentials Summary

| Account Type | Email | Password | URL |
|--------------|-------|----------|-----|
| **Customer** | customer@styleup.com | customer123 | /login |
| **Supplier** | supplier@styleup.com | sup12345 | /login |
| **Admin** | admin1@styleup.com | admin123 | /admin |

---

## 🔒 Security Notes

- All passwords are hashed in the database using bcrypt
- Passwords are case-sensitive
- JWT tokens expire after 7 days for users/suppliers
- JWT tokens expire after 24 hours for admins
- Never use these passwords in production!

---

## 🔄 Password Reset

If you need to reset passwords, run:
```bash
cd C:\xampp\htdocs\styleup-api
php update-passwords.php
```

This will reset all passwords to the defaults listed above.

---

## 🎯 Testing Order Flow

1. **Login as Customer** (customer@styleup.com / customer123)
2. **View Orders** → Profile → Order History
3. **See 4 orders** with different statuses
4. **Login as Supplier** (supplier@styleup.com / sup12345)
5. **Manage Orders** → Order Management
6. **Update Status** → Accept, Ship, Deliver orders

---

**Last Updated:** January 30, 2026
