# 🚀 QUICK START - Customer Login & Orders

## Step-by-Step Guide to Test Customer Login and Orders

---

## ⚡ Quick Setup (2 Steps)

### Step 1: Create Test Customer with Sample Orders

**Double-click this file:**
```
CREATE_SAMPLE_ORDERS.bat
```

**What it does:**
- ✅ Creates customer account: `customer@styleup.com` / `customer123`
- ✅ Creates shopping cart
- ✅ Creates default shipping address
- ✅ Creates 4 sample orders:
  - 1 PENDING order 🟡
  - 1 PROCESSING order 🔵
  - 1 SHIPPED order 🟣
  - 1 DELIVERED order 🟢
- ✅ Creates notifications for each order

**Expected Output:**
```
╔════════════════════════════════════════════════════════════╗
║        CREATING SAMPLE ORDERS WITH DIFFERENT STATUSES      ║
╚════════════════════════════════════════════════════════════╝

📋 Step 1: Checking for test customer...
   ✅ Customer created (ID: X)

📋 Step 2: Checking for shipping address...
   ✅ Address created (ID: X)

📋 Step 3: Getting products for orders...
   ✅ Found X products

📋 Step 4: Creating PENDING order...
   ✅ Order #ORD-XXXXXXXX created - Status: PENDING 🟡

📋 Step 5: Creating PROCESSING order...
   ✅ Order #ORD-XXXXXXXX created - Status: PROCESSING 🔵

📋 Step 6: Creating SHIPPED order...
   ✅ Order #ORD-XXXXXXXX created - Status: SHIPPED 🟣

📋 Step 7: Creating DELIVERED order...
   ✅ Order #ORD-XXXXXXXX created - Status: DELIVERED 🟢

╔════════════════════════════════════════════════════════════╗
║                  ✅ SETUP COMPLETE!                        ║
╚════════════════════════════════════════════════════════════╝
```

### Step 2: Start Frontend (if not running)

```bash
cd frontend
npm run dev
```

Frontend will be at: **http://localhost:5174**

---

## 🔐 Login as Customer

### Method 1: Use Test Credentials

1. Go to: **http://localhost:5174/login**
2. Enter credentials:
   - **Email:** `customer@styleup.com`
   - **Password:** `customer123`
3. Click **"Sign In"**

### Method 2: Copy from Login Page

The login page now shows test credentials:
- **Customer:** customer@styleup.com | customer123
- **Supplier:** supplier@styleup.com | sup12345

---

## 📦 View Your Orders

After logging in as customer:

1. Click your **profile icon** (top right)
2. Click **"Order History"**
3. You'll see **4 orders** with different statuses:

```
┌─────────────────────────────────────────┐
│ Order #ORD-20260130-ABC123              │
│ Status: PENDING 🟡                      │
│ Total: $XX.XX                           │
│ Date: Today                             │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Order #ORD-20260130-DEF456              │
│ Status: PROCESSING 🔵                   │
│ Total: $XX.XX                           │
│ Date: Yesterday                         │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Order #ORD-20260130-GHI789              │
│ Status: SHIPPED 🟣                      │
│ Total: $XX.XX                           │
│ Date: 2 days ago                        │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Order #ORD-20260125-JKL012              │
│ Status: DELIVERED 🟢                    │
│ Total: $XX.XX                           │
│ Date: 5 days ago                        │
└─────────────────────────────────────────┘
```

4. **Click on any order** to see:
   - Order items with images
   - Shipping address
   - Order status
   - Total amount
   - Supplier information

---

## 🔔 Check Notifications

1. Click the **bell icon** (top right)
2. See notifications for each order:
   - "Your order #XXX has been placed successfully"
   - "Your order #XXX is now being processed"
   - "Your order #XXX has been shipped"
   - "Your order #XXX has been delivered"

---

## 🏪 Test Supplier Side

### Login as Supplier

1. Open a **new browser tab** (or use incognito)
2. Go to: **http://localhost:5174/login**
3. Enter credentials:
   - **Email:** `supplier@styleup.com`
   - **Password:** `sup12345`
4. Click **"Sign In"**

### View Orders

1. Click **"Order Management"** in sidebar
2. See all orders containing your products
3. Click on an order to expand
4. See customer information and shipping address

### Update Order Status

For PENDING orders:
- Click **"Accept & Process"** → Status becomes PROCESSING 🔵

For PROCESSING orders:
- Click **"Mark as Shipped"** → Status becomes SHIPPED 🟣

For SHIPPED orders:
- Click **"Mark as Delivered"** → Status becomes DELIVERED 🟢

**Customer receives notification for each status change!**

---

## 🎯 Complete Test Flow

### 1. Customer Places New Order

1. Login as customer
2. Go to **Shop**
3. Click **"Add to Cart"** on any product
4. Click **cart icon** (top right)
5. Click **"Proceed to Checkout"**
6. Select shipping address
7. Click **"Place Order"**

**Result:**
- ✅ Order created with status: PENDING 🟡
- ✅ Notification sent to supplier
- ✅ Notification sent to customer
- ✅ Cart cleared

### 2. Supplier Processes Order

1. Switch to supplier tab
2. See notification: "New order for your product"
3. Go to **Order Management**
4. Find the new order (status: PENDING)
5. Click **"Accept & Process"**

**Result:**
- ✅ Order status: PENDING → PROCESSING 🔵
- ✅ Customer receives notification

### 3. Supplier Ships Order

1. Click **"Mark as Shipped"**

**Result:**
- ✅ Order status: PROCESSING → SHIPPED 🟣
- ✅ Customer receives notification

### 4. Order Delivered

1. Click **"Mark as Delivered"**

**Result:**
- ✅ Order status: SHIPPED → DELIVERED 🟢
- ✅ Customer receives notification

### 5. Customer Tracks Progress

1. Switch to customer tab
2. Go to **Order History**
3. See order with updated status
4. Check notifications for all updates

---

## ❌ Troubleshooting

### Problem: "Customer not found" or "Invalid credentials"

**Solution:** Run the setup script
```
Double-click: CREATE_SAMPLE_ORDERS.bat
```

### Problem: No products to order

**Solution:** Make sure you have products in the database
- Login as admin: http://localhost:5174/admin
- Go to Product Management
- Add some products

### Problem: Can't see orders

**Solution:** 
1. Make sure you ran `CREATE_SAMPLE_ORDERS.bat`
2. Check that you're logged in as the correct customer
3. Refresh the page

### Problem: Backend not responding

**Solution:**
1. Make sure XAMPP is running
2. Check Apache and MySQL are started
3. Verify backend is at: http://localhost/styleup-api

### Problem: Frontend not loading

**Solution:**
```bash
cd frontend
npm install
npm run dev
```

---

## 📝 All Test Credentials

| Account | Email | Password | Purpose |
|---------|-------|----------|---------|
| **Customer** | customer@styleup.com | customer123 | Place & track orders |
| **Supplier** | supplier@styleup.com | sup12345 | Manage orders |
| **Admin** | admin1@styleup.com | admin123 | Manage everything |

---

## 🎊 What You Can Test

### As Customer:
- ✅ Login with customer@styleup.com
- ✅ View 4 sample orders with different statuses
- ✅ See order details (items, address, status)
- ✅ Filter orders by status
- ✅ Check notifications
- ✅ Place new orders
- ✅ Track order progress

### As Supplier:
- ✅ Login with supplier@styleup.com
- ✅ View orders for your products
- ✅ See customer information
- ✅ Update order status
- ✅ Receive notifications
- ✅ Filter orders by status

### Complete Flow:
- ✅ Customer orders → PENDING
- ✅ Supplier accepts → PROCESSING
- ✅ Supplier ships → SHIPPED
- ✅ Supplier confirms → DELIVERED
- ✅ Notifications at each step

---

## 🚀 Ready to Test!

1. **Run:** `CREATE_SAMPLE_ORDERS.bat`
2. **Login:** http://localhost:5174/login
3. **Email:** customer@styleup.com
4. **Password:** customer123
5. **View Orders:** Profile → Order History

**Everything is ready to test!** 🎉

---

**Need Help?**
- Check `ORDER_SYSTEM_COMPLETE.md` for full documentation
- Check `LOGIN_CREDENTIALS.md` for all credentials
- Check `ORDER_FLOW_VISUAL.md` for visual guides
