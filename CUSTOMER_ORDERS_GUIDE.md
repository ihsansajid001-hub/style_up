# Customer Orders Setup Guide

## Overview
This guide helps you create a complete test environment with customers, suppliers, and orders in different states.

## What Gets Created

### 3 Suppliers
1. **Fashion House Co.** - supplier1@styleup.com
2. **Elegant Designs Ltd.** - supplier2@styleup.com
3. **Style Masters Inc.** - supplier3@styleup.com

### 3 Products (One per Supplier)
1. **Elegant Evening Dress** - $50.00 (Supplier 1)
2. **Designer Handbag Collection** - $75.00 (Supplier 2)
3. **Luxury Watch Set** - $100.00 (Supplier 3)

### 3 Customers
1. **John Doe** - customer1@example.com
2. **Jane Smith** - customer2@example.com
3. **Mike Johnson** - customer3@example.com

### 3 Orders (Different Statuses)
1. **Order 1** - Customer 1 → Supplier 1 → **CANCELLED**
   - Product: Elegant Evening Dress
   - Quantity: 2
   - Total: $100.00
   - Status: Cancelled, Refunded

2. **Order 2** - Customer 2 → Supplier 2 → **COMPLETED**
   - Product: Designer Handbag Collection
   - Quantity: 2
   - Total: $150.00
   - Status: Delivered, Paid

3. **Order 3** - Customer 3 → Supplier 3 → **PENDING**
   - Product: Luxury Watch Set
   - Quantity: 2
   - Total: $200.00
   - Status: Pending, Paid

## Installation Methods

### Method 1: Using PHP Script (Recommended)
```bash
# Run the batch file
CREATE_CUSTOMERS_AND_ORDERS.bat

# Or run PHP directly
php backend/create-customers-and-orders.php
```

**Advantages:**
- Automatically checks for existing data
- Won't create duplicates
- Shows detailed progress
- Handles errors gracefully

### Method 2: Using SQL Script
```bash
# Run the batch file
LOAD_CUSTOMERS_ORDERS.bat

# Or import directly
mysql -u root -p styleup_db < backend/database/create-customers-orders.sql
```

**Advantages:**
- Faster execution
- Can be run from phpMyAdmin
- Shows verification queries

## Login Credentials

### All Passwords
- Customers: `customer123`
- Suppliers: `supplier123`

### Customer Logins
```
Email: customer1@example.com
Password: customer123
Name: John Doe
Order Status: CANCELLED

Email: customer2@example.com
Password: customer123
Name: Jane Smith
Order Status: COMPLETED

Email: customer3@example.com
Password: customer123
Name: Mike Johnson
Order Status: PENDING
```

### Supplier Logins
```
Email: supplier1@styleup.com
Password: supplier123
Business: Fashion House Co.
Has: 1 Cancelled Order

Email: supplier2@styleup.com
Password: supplier123
Business: Elegant Designs Ltd.
Has: 1 Completed Order

Email: supplier3@styleup.com
Password: supplier123
Business: Style Masters Inc.
Has: 1 Pending Order
```

## Testing Scenarios

### Test Customer Order Views
1. Login as `customer1@example.com`
   - View cancelled order
   - Check refund status
   - Verify order history

2. Login as `customer2@example.com`
   - View completed/delivered order
   - Check delivery confirmation
   - Leave review (if feature exists)

3. Login as `customer3@example.com`
   - View pending order
   - Check order tracking
   - Cancel order (test cancellation)

### Test Supplier Order Management
1. Login as `supplier1@styleup.com`
   - View cancelled order
   - Check cancellation reason
   - Review refund process

2. Login as `supplier2@styleup.com`
   - View completed order
   - Check delivery confirmation
   - Review earnings

3. Login as `supplier3@styleup.com`
   - View pending order
   - Update order status
   - Add tracking information

### Test Admin Dashboard
Login as admin and verify:
- All 3 orders appear in order management
- Order statuses are correct
- Customer and supplier information is accurate
- Revenue calculations include completed orders only

## Order Status Flow

### Cancelled Order (Customer 1)
```
Created → Paid → Cancelled → Refunded
```

### Completed Order (Customer 2)
```
Created → Paid → Processing → Shipped → Delivered
```

### Pending Order (Customer 3)
```
Created → Paid → Pending (awaiting processing)
```

## Verification Queries

### Check All Orders
```sql
SELECT 
    o.order_id,
    CONCAT(u.first_name, ' ', u.last_name) AS customer,
    s.business_name AS supplier,
    o.total_amount,
    o.status,
    o.payment_status
FROM `order` o
JOIN users u ON o.user_id = u.user_id
JOIN order_item oi ON o.order_id = oi.order_id
JOIN supplier s ON oi.supplier_id = s.supplier_id
ORDER BY o.order_id DESC
LIMIT 3;
```

### Check Customers
```sql
SELECT 
    user_id,
    CONCAT(first_name, ' ', last_name) AS name,
    email,
    phone,
    role,
    status
FROM users
WHERE email LIKE 'customer%@example.com';
```

### Check Suppliers
```sql
SELECT 
    s.supplier_id,
    s.business_name,
    u.email,
    s.approval_status,
    COUNT(p.product_id) AS product_count
FROM supplier s
JOIN users u ON s.user_id = u.user_id
LEFT JOIN products p ON s.supplier_id = p.supplier_id
WHERE u.email LIKE 'supplier%@styleup.com'
GROUP BY s.supplier_id;
```

## Troubleshooting

### Issue: Duplicate Key Error
**Solution:** Data already exists. Either:
- Use the PHP script (handles duplicates automatically)
- Delete existing data first:
```sql
DELETE FROM order_item WHERE order_id IN (SELECT order_id FROM `order` WHERE user_id IN (SELECT user_id FROM users WHERE email LIKE '%@example.com'));
DELETE FROM `order` WHERE user_id IN (SELECT user_id FROM users WHERE email LIKE '%@example.com');
DELETE FROM users WHERE email LIKE 'customer%@example.com' OR email LIKE 'supplier%@styleup.com';
```

### Issue: Foreign Key Constraint
**Solution:** Ensure category_id exists:
```sql
INSERT INTO categories (name, slug, is_active) 
VALUES ('Fashion', 'fashion', 1)
ON DUPLICATE KEY UPDATE category_id=LAST_INSERT_ID(category_id);
```

### Issue: Can't Login
**Solution:** Password hash might be wrong. Reset password:
```sql
-- Password: customer123
UPDATE users 
SET password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'
WHERE email = 'customer1@example.com';
```

## Next Steps

After creating the data:

1. **Test Customer Portal**
   - Login as each customer
   - View order history
   - Check order details
   - Test order tracking

2. **Test Supplier Portal**
   - Login as each supplier
   - View orders
   - Update order status
   - Add tracking numbers

3. **Test Admin Dashboard**
   - View all orders
   - Filter by status
   - Generate reports
   - Manage customers/suppliers

4. **Test Order Workflows**
   - Cancel pending order
   - Mark order as shipped
   - Complete delivery
   - Process refunds

## Files Created

- `backend/create-customers-and-orders.php` - PHP script
- `backend/database/create-customers-orders.sql` - SQL script
- `CREATE_CUSTOMERS_AND_ORDERS.bat` - PHP runner
- `LOAD_CUSTOMERS_ORDERS.bat` - SQL runner
- `CUSTOMER_ORDERS_GUIDE.md` - This guide

## Support

If you encounter issues:
1. Check MySQL is running
2. Verify database exists: `styleup_db`
3. Check table structure matches schema
4. Review error messages in console
5. Check PHP error logs

---

**Ready to test your complete order system!** 🎉
