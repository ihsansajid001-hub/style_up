# 🚀 ORDER SYSTEM - QUICK START GUIDE

## Complete Customer-to-Supplier Order Flow

---

## 📋 What You Get

A complete order management system where:
- **Customers** can order products from suppliers
- **Orders** start as PENDING when placed
- **Suppliers** get notified about new orders
- **Suppliers** can update order status (PROCESSING → SHIPPED → DELIVERED)
- **Customers** see order progress in real-time
- **Both** receive notifications on status changes

---

## ⚡ Quick Setup (3 Steps)

### Step 1: Create Test Customer
Double-click: **`CREATE_TEST_CUSTOMER.bat`**

This creates:
- Customer account: `customer@styleup.com` / `customer123`
- Shopping cart
- Default shipping address

### Step 2: Start Frontend
```bash
cd frontend
npm run dev
```
Frontend runs at: http://localhost:5174

### Step 3: Ensure Backend is Running
Backend should be at: http://localhost/styleup-api

---

## 🎮 Test the Complete Flow

### 1️⃣ Customer Places Order

**Login as Customer:**
1. Go to http://localhost:5174/login
2. Email: `customer@styleup.com`
3. Password: `customer123`
4. Click "Sign In"

**Shop & Order:**
1. Click "Shop" in navigation
2. Browse products
3. Click "Add to Cart" on any product
4. Click cart icon (top right)
5. Click "Proceed to Checkout"
6. Select shipping address
7. Click "Place Order"

**Result:**
- ✅ Order created with status: **PENDING**
- ✅ Cart cleared
- ✅ Notification sent to supplier
- ✅ You see order confirmation

### 2️⃣ Supplier Receives Notification

**Login as Supplier:**
1. Open new browser tab/window
2. Go to http://localhost:5174/login
3. Email: `supplier@styleup.com`
4. Password: `sup12345`
5. Click "Sign In"

**View Notification:**
1. See notification bell (top right) with red dot
2. Click bell icon
3. See: "New order #ORD-XXXXXX-XXXXXX for your product"
4. Click notification to go to orders

### 3️⃣ Supplier Processes Order

**In Supplier Dashboard:**
1. Click "Order Management" in sidebar
2. See the new order with status: **PENDING**
3. Click on the order to expand details
4. See customer information and shipping address
5. Click "Accept & Process" button

**Result:**
- ✅ Order status: PENDING → **PROCESSING**
- ✅ Customer receives notification: "Your order is being processed"

### 4️⃣ Supplier Ships Order

**Continue in Supplier Dashboard:**
1. Order now shows status: **PROCESSING**
2. Click "Mark as Shipped" button

**Result:**
- ✅ Order status: PROCESSING → **SHIPPED**
- ✅ Customer receives notification: "Your order has been shipped"

### 5️⃣ Order Delivered

**Continue in Supplier Dashboard:**
1. Order now shows status: **SHIPPED**
2. Click "Mark as Delivered" button

**Result:**
- ✅ Order status: SHIPPED → **DELIVERED**
- ✅ Customer receives notification: "Your order has been delivered"

### 6️⃣ Customer Tracks Order

**Switch back to Customer tab:**
1. Click profile icon (top right)
2. Click "Order History"
3. See your order with current status
4. Click on order to expand details
5. See all order items, shipping address, and status

**You can see:**
- Order number
- Order date
- Total amount
- Current status (with color coding)
- All items ordered
- Shipping address
- Status description

---

## 🎨 Order Status Colors

| Status | Color | Meaning |
|--------|-------|---------|
| **PENDING** | 🟡 Yellow | Order placed, awaiting supplier |
| **PROCESSING** | 🔵 Blue | Supplier is preparing order |
| **SHIPPED** | 🟣 Purple | Order is in transit |
| **DELIVERED** | 🟢 Green | Order completed successfully |
| **CANCELLED** | 🔴 Red | Order was cancelled |

---

## 📱 Where to Find Things

### Customer Side
- **Place Order:** Shop → Add to Cart → Checkout
- **Track Orders:** Profile → Order History
- **Notifications:** Bell icon (top right)

### Supplier Side
- **View Orders:** Supplier Dashboard → Order Management
- **Update Status:** Click order → Click status button
- **Notifications:** Bell icon (top right)

---

## 🔄 Order Status Flow

```
Customer places order
        ↓
    PENDING (Yellow)
        ↓
Supplier clicks "Accept & Process"
        ↓
   PROCESSING (Blue)
        ↓
Supplier clicks "Mark as Shipped"
        ↓
    SHIPPED (Purple)
        ↓
Supplier clicks "Mark as Delivered"
        ↓
   DELIVERED (Green)
```

---

## 🎯 Test Accounts

### Customer
```
URL: http://localhost:5174/login
Email: customer@styleup.com
Password: customer123
```

### Supplier
```
URL: http://localhost:5174/login
Email: supplier@styleup.com
Password: sup12345
```

### Admin
```
URL: http://localhost:5174/admin
Email: admin1@styleup.com
Password: admin123
```

---

## 💡 Tips

### For Testing
1. **Use two browser windows** - one for customer, one for supplier
2. **Check notifications** - both sides get real-time updates
3. **Refresh if needed** - notifications update automatically
4. **Try different products** - order from different suppliers

### Order Management
- Suppliers can only update orders for **their own products**
- Customers can **track all their orders** in one place
- **Notifications** keep everyone informed
- **Status colors** make it easy to see order progress

### Troubleshooting
- **No products?** Make sure you have products in the database
- **Can't place order?** Check that you have a shipping address
- **Supplier can't see order?** Make sure the product belongs to that supplier
- **No notifications?** Refresh the page or check the bell icon

---

## 📊 What Happens Behind the Scenes

### When Customer Places Order:
1. Order created in `orders` table
2. Items added to `order_item` table
3. Product stock updated in `products` table
4. Cart cleared in `cart_item` table
5. Notification created for supplier
6. Notification created for customer

### When Supplier Updates Status:
1. Order status updated in `orders` table
2. Notification created for customer
3. Customer sees update in Order History
4. Supplier sees updated status in Order Management

---

## ✅ Features Working

- ✅ Customer can place orders
- ✅ Orders start as PENDING
- ✅ Supplier receives notification
- ✅ Supplier can update status
- ✅ Customer receives status updates
- ✅ Real-time order tracking
- ✅ Order history for customers
- ✅ Order management for suppliers
- ✅ Notification system
- ✅ Stock management
- ✅ Cart clearing after order
- ✅ Multiple items per order
- ✅ Shipping address tracking

---

## 🎊 You're All Set!

The complete order flow is working:
1. Customer orders → PENDING
2. Supplier accepts → PROCESSING
3. Supplier ships → SHIPPED
4. Supplier confirms → DELIVERED
5. Everyone gets notified at each step!

**Start testing by running `CREATE_TEST_CUSTOMER.bat` and following the steps above!** 🚀

---

**Need Help?**
- Check `ORDER_SYSTEM_COMPLETE.md` for detailed documentation
- All API endpoints are documented
- Database schema is in `backend/database/erd-schema.sql`
