# 📊 ORDER FLOW - VISUAL GUIDE

## Complete Customer-to-Supplier Order Journey

---

## 🎬 The Story

```
┌─────────────────────────────────────────────────────────────┐
│                    CUSTOMER JOURNEY                          │
└─────────────────────────────────────────────────────────────┘

👤 Customer: "I want to buy a product!"
    ↓
🛍️  Browses Shop → Finds Product → Adds to Cart
    ↓
🛒 Goes to Cart → Reviews Items → Proceeds to Checkout
    ↓
📦 Places Order
    ↓
    ┌─────────────────────────────────────┐
    │  ORDER CREATED                      │
    │  Status: PENDING 🟡                 │
    │  Order #: ORD-20260130-ABC123       │
    │  Total: $59.98                      │
    └─────────────────────────────────────┘
    ↓
🔔 Customer gets notification: "Order placed successfully!"
🔔 Supplier gets notification: "New order for your product!"


┌─────────────────────────────────────────────────────────────┐
│                    SUPPLIER JOURNEY                          │
└─────────────────────────────────────────────────────────────┘

🏪 Supplier: "I have a new order!"
    ↓
🔔 Sees notification → Clicks to view order
    ↓
📋 Reviews order details:
    - Customer: John Customer
    - Address: 123 Main St, New York, NY
    - Items: 2x Stylish T-Shirt
    - Total: $59.98
    ↓
✅ Clicks "Accept & Process"
    ↓
    ┌─────────────────────────────────────┐
    │  ORDER UPDATED                      │
    │  Status: PROCESSING 🔵              │
    └─────────────────────────────────────┘
    ↓
🔔 Customer gets notification: "Your order is being processed"
    ↓
📦 Supplier prepares items → Packs order
    ↓
🚚 Clicks "Mark as Shipped"
    ↓
    ┌─────────────────────────────────────┐
    │  ORDER UPDATED                      │
    │  Status: SHIPPED 🟣                 │
    └─────────────────────────────────────┘
    ↓
🔔 Customer gets notification: "Your order has been shipped"
    ↓
🚚 Order in transit...
    ↓
📬 Order arrives at customer
    ↓
✅ Supplier clicks "Mark as Delivered"
    ↓
    ┌─────────────────────────────────────┐
    │  ORDER COMPLETED                    │
    │  Status: DELIVERED 🟢               │
    └─────────────────────────────────────┘
    ↓
🔔 Customer gets notification: "Your order has been delivered"


┌─────────────────────────────────────────────────────────────┐
│                 CUSTOMER TRACKS ORDER                        │
└─────────────────────────────────────────────────────────────┘

👤 Customer: "Where's my order?"
    ↓
📱 Goes to Profile → Order History
    ↓
📊 Sees order with current status:
    
    Order #ORD-20260130-ABC123
    Status: DELIVERED 🟢
    Total: $59.98
    Date: Jan 30, 2026
    
    Items:
    - 2x Stylish T-Shirt ($29.99 each)
    
    Shipping Address:
    123 Main St
    New York, NY 10001
    USA
    
    Status History:
    ✅ Order Placed (Jan 30, 10:30 AM)
    ✅ Processing (Jan 30, 11:00 AM)
    ✅ Shipped (Jan 30, 2:00 PM)
    ✅ Delivered (Jan 31, 10:00 AM)
    ↓
😊 Customer: "Perfect! Order received!"
```

---

## 🎯 Status Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    ORDER STATUS FLOW                          │
└──────────────────────────────────────────────────────────────┘

    Customer Places Order
            ↓
    ┌───────────────┐
    │   PENDING 🟡  │  ← Order created, awaiting supplier
    └───────────────┘
            ↓
    Supplier clicks "Accept & Process"
            ↓
    ┌───────────────┐
    │ PROCESSING 🔵 │  ← Supplier preparing order
    └───────────────┘
            ↓
    Supplier clicks "Mark as Shipped"
            ↓
    ┌───────────────┐
    │  SHIPPED 🟣   │  ← Order in transit
    └───────────────┘
            ↓
    Supplier clicks "Mark as Delivered"
            ↓
    ┌───────────────┐
    │ DELIVERED 🟢  │  ← Order completed!
    └───────────────┘

Alternative Paths:
    
    PENDING ──────────────┐
                          ↓
    PROCESSING ───────→ CANCELLED 🔴
                          ↑
    (Supplier can cancel) │
```

---

## 🔔 Notification Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    NOTIFICATION SYSTEM                        │
└──────────────────────────────────────────────────────────────┘

EVENT: Order Placed
    ↓
    ├─→ Customer Notification:
    │   "Your order #ORD-XXX has been placed successfully"
    │
    └─→ Supplier Notification:
        "New order #ORD-XXX for your product"

EVENT: Status → PROCESSING
    ↓
    └─→ Customer Notification:
        "Your order #ORD-XXX is now being processed"

EVENT: Status → SHIPPED
    ↓
    └─→ Customer Notification:
        "Your order #ORD-XXX has been shipped"

EVENT: Status → DELIVERED
    ↓
    └─→ Customer Notification:
        "Your order #ORD-XXX has been delivered"

EVENT: Status → CANCELLED
    ↓
    └─→ Customer Notification:
        "Your order #ORD-XXX has been cancelled"
```

---

## 💾 Database Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    DATABASE OPERATIONS                        │
└──────────────────────────────────────────────────────────────┘

Customer Places Order:
    ↓
    ┌─────────────────────────────────────┐
    │ 1. INSERT INTO orders               │
    │    - order_number                   │
    │    - customer_id                    │
    │    - total_amount                   │
    │    - status = 'PENDING'             │
    └─────────────────────────────────────┘
    ↓
    ┌─────────────────────────────────────┐
    │ 2. INSERT INTO order_item           │
    │    - order_id                       │
    │    - product_id                     │
    │    - quantity                       │
    │    - price                          │
    └─────────────────────────────────────┘
    ↓
    ┌─────────────────────────────────────┐
    │ 3. UPDATE products                  │
    │    SET stock_quantity =             │
    │        stock_quantity - quantity    │
    └─────────────────────────────────────┘
    ↓
    ┌─────────────────────────────────────┐
    │ 4. DELETE FROM cart_item            │
    │    WHERE cart_id = customer_cart    │
    └─────────────────────────────────────┘
    ↓
    ┌─────────────────────────────────────┐
    │ 5. INSERT INTO notifications        │
    │    - For supplier (NEW_ORDER)       │
    │    - For customer (ORDER_PLACED)    │
    └─────────────────────────────────────┘

Supplier Updates Status:
    ↓
    ┌─────────────────────────────────────┐
    │ 1. UPDATE orders                    │
    │    SET status = new_status          │
    └─────────────────────────────────────┘
    ↓
    ┌─────────────────────────────────────┐
    │ 2. INSERT INTO notifications        │
    │    - For customer (STATUS_UPDATE)   │
    └─────────────────────────────────────┘
```

---

## 🖥️ User Interface Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    CUSTOMER INTERFACE                         │
└──────────────────────────────────────────────────────────────┘

Home Page
    ↓
Shop Page
    ↓
Product Card → "Add to Cart" button
    ↓
Cart Icon (top right) → Shows item count
    ↓
Shopping Cart Page
    ↓
"Proceed to Checkout" button
    ↓
Checkout Page
    ↓
"Place Order" button
    ↓
Order Confirmation
    ↓
Profile → "Order History"
    ↓
Order History Page
    ├─ Filter by status
    ├─ Click order to expand
    └─ View order details


┌──────────────────────────────────────────────────────────────┐
│                    SUPPLIER INTERFACE                         │
└──────────────────────────────────────────────────────────────┘

Supplier Dashboard
    ↓
Notification Bell (top right) → Red dot for new
    ↓
Click notification → "New order for your product"
    ↓
Order Management (sidebar)
    ↓
Order List
    ├─ Filter by status
    ├─ Click order to expand
    └─ View order details
        ├─ Customer information
        ├─ Shipping address
        ├─ Order items
        └─ Status update buttons
            ├─ "Accept & Process"
            ├─ "Mark as Shipped"
            ├─ "Mark as Delivered"
            └─ "Cancel Order"
```

---

## 🎨 Visual Status Indicators

```
┌──────────────────────────────────────────────────────────────┐
│                    STATUS COLORS & ICONS                      │
└──────────────────────────────────────────────────────────────┘

🟡 PENDING
   Color: Yellow background, dark yellow text
   Icon: Clock
   Message: "Order placed, awaiting supplier"

🔵 PROCESSING
   Color: Blue background, dark blue text
   Icon: Package
   Message: "Supplier is preparing order"

🟣 SHIPPED
   Color: Purple background, dark purple text
   Icon: Truck
   Message: "Order is in transit"

🟢 DELIVERED
   Color: Green background, dark green text
   Icon: Check Circle
   Message: "Order completed successfully"

🔴 CANCELLED
   Color: Red background, dark red text
   Icon: X Circle
   Message: "Order was cancelled"

⚪ REFUNDED
   Color: Gray background, dark gray text
   Icon: Undo
   Message: "Order was refunded"
```

---

## 📱 Responsive Design

```
┌──────────────────────────────────────────────────────────────┐
│                    DEVICE LAYOUTS                             │
└──────────────────────────────────────────────────────────────┘

Mobile (< 768px):
    ┌─────────────┐
    │   Header    │
    ├─────────────┤
    │   Order 1   │
    │   [Expand]  │
    ├─────────────┤
    │   Order 2   │
    │   [Expand]  │
    ├─────────────┤
    │   Order 3   │
    │   [Expand]  │
    └─────────────┘

Tablet (768px - 1024px):
    ┌─────────────────────────┐
    │        Header           │
    ├─────────────────────────┤
    │   Order 1    [Expand]   │
    ├─────────────────────────┤
    │   Order 2    [Expand]   │
    ├─────────────────────────┤
    │   Order 3    [Expand]   │
    └─────────────────────────┘

Desktop (> 1024px):
    ┌───────────────────────────────────┐
    │            Header                 │
    ├───────────────────────────────────┤
    │  Order 1  │  Details  │ [Expand]  │
    ├───────────────────────────────────┤
    │  Order 2  │  Details  │ [Expand]  │
    ├───────────────────────────────────┤
    │  Order 3  │  Details  │ [Expand]  │
    └───────────────────────────────────┘
```

---

## 🎊 Complete System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    FULL SYSTEM DIAGRAM                        │
└──────────────────────────────────────────────────────────────┘

    ┌─────────────┐
    │  CUSTOMER   │
    └──────┬──────┘
           │
           ↓
    ┌─────────────┐
    │  FRONTEND   │ ← React + TypeScript
    │  (Port 5174)│
    └──────┬──────┘
           │
           ↓ HTTP Requests (JWT Token)
           │
    ┌─────────────┐
    │  BACKEND    │ ← PHP APIs
    │  (Port 80)  │
    └──────┬──────┘
           │
           ↓ SQL Queries (PDO)
           │
    ┌─────────────┐
    │  DATABASE   │ ← MySQL
    │  (Port 3306)│
    └──────┬──────┘
           │
           ↓ Data Storage
           │
    ┌─────────────┐
    │   TABLES    │
    │  - orders   │
    │  - order_   │
    │    item     │
    │  - notifi-  │
    │    cations  │
    │  - products │
    │  - customer │
    │  - supplier │
    └─────────────┘
```

---

**This visual guide shows the complete order flow from start to finish!** 🎨
