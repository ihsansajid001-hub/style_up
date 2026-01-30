# Supplier Product Workflow - Complete Implementation Guide

## Overview
This document describes the complete workflow for suppliers to add products, admin approval, customer viewing, and order management.

## Complete Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                    1. SUPPLIER ADDS PRODUCT                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Supplier Dashboard → Add Product                       │    │
│  │  - Choose Category (from database)                      │    │
│  │  - Upload Image                                         │    │
│  │  - Enter Name, Description                              │    │
│  │  - Set Price                                            │    │
│  │  - Add Sizes (optional)                                 │    │
│  │  - Add Colors (optional)                                │    │
│  │  - Set Stock Quantity                                   │    │
│  │  [Submit Product]                                       │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Status: PENDING
                              │ Notification sent to Admin
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    2. ADMIN REVIEWS PRODUCT                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Admin Dashboard → Pending Approvals                    │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │  Product: "Wireless Headphones"                   │  │    │
│  │  │  Supplier: "TechStore Inc"                        │  │    │
│  │  │  Category: Electronics                            │  │    │
│  │  │  Price: $89.99                                    │  │    │
│  │  │  Stock: 50 units                                  │  │    │
│  │  │  [View Details] [Approve] [Reject]               │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Admin clicks [Approve]
                              │ Status: APPROVED
                              │ Notification sent to Supplier
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                 3. PRODUCT APPEARS ON WEBSITE                    │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Customer View → Shop → Electronics                     │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │  [Product Card]                                   │  │    │
│  │  │  Image: Wireless Headphones                       │  │    │
│  │  │  Price: $89.99                                    │  │    │
│  │  │  Supplier: TechStore Inc                          │  │    │
│  │  │  Rating: ⭐⭐⭐⭐⭐ (4.5)                           │  │    │
│  │  │  [Add to Cart] [❤ Wishlist]                      │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Customer clicks product
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  4. CUSTOMER VIEWS PRODUCT DETAILS               │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Product Detail Page                                    │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │  Wireless Headphones                              │  │    │
│  │  │  by TechStore Inc ← SUPPLIER NAME SHOWN           │  │    │
│  │  │                                                    │  │    │
│  │  │  Price: $89.99                                    │  │    │
│  │  │  Stock: 50 available                              │  │    │
│  │  │                                                    │  │    │
│  │  │  Description: High-quality wireless...            │  │    │
│  │  │                                                    │  │    │
│  │  │  Select Color: [Black] [White] [Blue]            │  │    │
│  │  │  Select Size: [S] [M] [L] [XL]                   │  │    │
│  │  │                                                    │  │    │
│  │  │  Quantity: [- 1 +]                                │  │    │
│  │  │                                                    │  │    │
│  │  │  [Add to Cart] [Buy Now]                          │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Customer adds to cart & checks out
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    5. CUSTOMER PLACES ORDER                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Checkout Page                                          │    │
│  │  - Shipping Address                                     │    │
│  │  - Payment Method                                       │    │
│  │  [Place Order]                                          │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Order Created
                              │ Status: PENDING
                              │ Notification sent to Supplier
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                 6. SUPPLIER RECEIVES NOTIFICATION                │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Supplier Dashboard → Notifications                     │    │
│  │  🔔 New Order #12345                                    │    │
│  │  Customer: John Doe                                     │    │
│  │  Product: Wireless Headphones x1                        │    │
│  │  Total: $89.99                                          │    │
│  │  [View Order]                                           │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Supplier clicks [View Order]
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  7. SUPPLIER MANAGES ORDER                       │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Order Management → Order #12345                        │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │  Status: PENDING                                  │  │    │
│  │  │                                                    │  │    │
│  │  │  Customer Information:                            │  │    │
│  │  │  - Name: John Doe                                 │  │    │
│  │  │  - Email: john@example.com                        │  │    │
│  │  │  - Phone: +1 234 567 8900                         │  │    │
│  │  │                                                    │  │    │
│  │  │  Shipping Address:                                │  │    │
│  │  │  123 Main St, New York, NY 10001                  │  │    │
│  │  │                                                    │  │    │
│  │  │  Products:                                        │  │    │
│  │  │  - Wireless Headphones x1 - $89.99               │  │    │
│  │  │                                                    │  │    │
│  │  │  Actions:                                         │  │    │
│  │  │  [Accept & Process] [Cancel Order]               │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Supplier clicks [Accept & Process]
                              │ Status: PROCESSING
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    8. SUPPLIER SHIPS ORDER                       │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Order #12345 - Status: PROCESSING                      │    │
│  │  [Mark as Shipped]                                      │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Status: SHIPPED
                              │ Notification sent to Customer
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   9. CUSTOMER RECEIVES ORDER                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Customer Dashboard → Order Tracking                    │    │
│  │  Order #12345 - Status: SHIPPED 📦                      │    │
│  │  Estimated Delivery: 3-5 business days                  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Order delivered
                              │ Supplier marks as DELIVERED
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      10. ORDER COMPLETED                         │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Order #12345 - Status: DELIVERED ✓                     │    │
│  │  Customer can leave review                              │    │
│  │  Supplier receives payment                              │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Order Status Flow

```
PENDING → PROCESSING → SHIPPED → DELIVERED
   ↓
CANCELLED (can be cancelled from PENDING or PROCESSING)
```

### Status Descriptions

1. **PENDING** - Order placed, waiting for supplier to accept
2. **PROCESSING** - Supplier accepted, preparing the order
3. **SHIPPED** - Order shipped, on the way to customer
4. **DELIVERED** - Order delivered successfully
5. **CANCELLED** - Order cancelled by supplier or customer

## Database Schema

### Products Table
```sql
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    supplier_id INT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    quantity INT DEFAULT 0,
    main_image VARCHAR(255),
    approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

### Orders Table
```sql
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED') DEFAULT 'PENDING',
    shipping_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Order Items Table
```sql
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    supplier_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    size VARCHAR(50),
    color VARCHAR(50),
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);
```

## API Endpoints

### Supplier Endpoints

1. **Create Product**
   - POST `/api/supplier/products/create.php`
   - Creates product with status: PENDING
   - Sends notification to admin

2. **Get Supplier Products**
   - GET `/api/supplier/products/get-all.php`
   - Returns all products for logged-in supplier

3. **Get Supplier Orders**
   - GET `/api/supplier/orders/get-all.php`
   - Returns orders containing supplier's products

4. **Update Order Status**
   - POST `/api/supplier/orders/update-status.php`
   - Updates order status (PENDING → PROCESSING → SHIPPED → DELIVERED)

### Admin Endpoints

1. **Get Pending Products**
   - GET `/api/admin/products/get-pending.php`
   - Returns products with status: PENDING

2. **Approve Product**
   - POST `/api/admin/products/approve.php`
   - Changes status to APPROVED
   - Sends notification to supplier

3. **Reject Product**
   - POST `/api/admin/products/reject.php`
   - Changes status to REJECTED
   - Sends notification to supplier

### Customer Endpoints

1. **Get All Products**
   - GET `/api/products/get-all.php`
   - Returns only APPROVED products

2. **Get Product Details**
   - GET `/api/products/get-by-id.php?id=123`
   - Returns product with supplier information

3. **Create Order**
   - POST `/api/orders/create.php`
   - Creates order and sends notification to supplier

## Implementation Checklist

### Backend (PHP)
- [x] Product creation with PENDING status
- [x] Supplier order management
- [ ] Admin product approval endpoint
- [ ] Get pending products endpoint
- [ ] Product approval notifications
- [ ] Order notifications to supplier

### Frontend (React)
- [x] Supplier product creation form
- [x] Supplier order management
- [ ] Admin pending approvals page (update to use real API)
- [ ] Show supplier name on product cards
- [ ] Show supplier name on product detail page
- [ ] Order notifications for suppliers

### Database
- [x] Products table with approval_status
- [x] Orders table
- [x] Order items table
- [x] Notifications table

## Testing Steps

### 1. Test Supplier Product Creation
1. Login as supplier
2. Go to "Add Product"
3. Fill in all details
4. Submit
5. Verify product status is PENDING
6. Verify admin receives notification

### 2. Test Admin Approval
1. Login as admin
2. Go to "Pending Approvals"
3. See the new product
4. Click "Approve"
5. Verify product status changes to APPROVED
6. Verify supplier receives notification

### 3. Test Customer View
1. Logout from admin
2. Browse shop as customer
3. Verify approved product appears
4. Click product
5. Verify supplier name is shown
6. Add to cart and checkout

### 4. Test Supplier Order Management
1. Login as supplier
2. Go to "Order Management"
3. See new order
4. Click "Accept & Process"
5. Click "Mark as Shipped"
6. Verify customer receives notification

## Next Steps

1. Create admin approval endpoints
2. Update PendingApproval component to use real API
3. Add supplier name to ProductCard component
4. Add supplier name to ProductDetailPage
5. Implement order notifications
6. Test complete workflow

## Notes

- Products must be approved by admin before appearing on website
- Suppliers can only see orders for their own products
- Customers can see supplier name on product pages
- Order status can only move forward (except CANCELLED)
- Notifications are sent at each status change
