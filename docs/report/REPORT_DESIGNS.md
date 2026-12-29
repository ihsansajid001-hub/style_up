# Report Designs - Style Up E-Commerce System

## Meaningful Query Reports for Business Monitoring and Decision Making

---

## MODULE 1: USER MANAGEMENT REPORTS

### Report 1.1: Customer Registration and Activity Report

**Purpose:** Monitor customer growth and engagement patterns for marketing decisions.

**SQL Query:**
```sql
SELECT 
    u.user_id AS 'Customer ID',
    c.full_name AS 'Customer Name',
    u.email AS 'Email',
    c.phone AS 'Phone',
    u.created_at AS 'Registration Date',
    COUNT(DISTINCT a.address_id) AS 'Saved Addresses',
    COUNT(DISTINCT w.wishlist_id) AS 'Wishlist Items',
    COUNT(DISTINCT o.order_id) AS 'Total Orders',
    COALESCE(SUM(o.total_amount), 0) AS 'Total Spent',
    u.status AS 'Account Status'
FROM users u
INNER JOIN customer c ON u.user_id = c.user_id
LEFT JOIN address a ON u.user_id = a.user_id
LEFT JOIN wishlist w ON c.customer_id = w.customer_id
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE u.role = 'CUSTOMER'
GROUP BY u.user_id, c.full_name, u.email, c.phone, u.created_at, u.status
ORDER BY u.created_at DESC;
```

**Sample Output:**

| Customer ID | Customer Name | Email | Phone | Registration Date | Saved Addresses | Wishlist Items | Total Orders | Total Spent | Account Status |
|-------------|---------------|-------|-------|-------------------|-----------------|----------------|--------------|-------------|----------------|
| 1 | John Customer | customer@styleup.com | +1234567890 | 2024-01-15 10:30:00 | 3 | 5 | 8 | $1,245.50 | ACTIVE |
| 2 | Sarah Johnson | sarah@email.com | +1234567891 | 2024-01-20 14:20:00 | 2 | 12 | 3 | $567.80 | ACTIVE |
| 3 | Mike Wilson | mike@email.com | +1234567892 | 2024-02-01 09:15:00 | 1 | 8 | 1 | $89.99 | ACTIVE |

**Business Insights:**
- Identify most active customers for loyalty programs
- Track customer engagement through wishlist and order activity
- Monitor registration trends over time
- Identify inactive customers for re-engagement campaigns

---

### Report 1.2: Supplier Performance Report

**Purpose:** Evaluate supplier performance for approval and partnership decisions.

**SQL Query:**
```sql
SELECT 
    s.supplier_id AS 'Supplier ID',
    s.business_name AS 'Business Name',
    u.email AS 'Email',
    s.contact AS 'Contact',
    s.approval_status AS 'Status',
    s.approval_date AS 'Approved Date',
    COUNT(DISTINCT p.product_id) AS 'Total Products',
    COUNT(DISTINCT CASE WHEN p.approval_status = 'APPROVED' THEN p.product_id END) AS 'Approved Products',
    COUNT(DISTINCT CASE WHEN p.approval_status = 'PENDING' THEN p.product_id END) AS 'Pending Products',
    COALESCE(SUM(p.sales_count), 0) AS 'Total Sales',
    s.total_earnings AS 'Total Earnings',
    AVG(pr.rating) AS 'Avg Product Rating'
FROM supplier s
INNER JOIN users u ON s.user_id = u.user_id
LEFT JOIN products p ON s.supplier_id = p.supplier_id
LEFT JOIN product_review pr ON p.product_id = pr.product_id
WHERE u.role = 'SUPPLIER'
GROUP BY s.supplier_id, s.business_name, u.email, s.contact, s.approval_status, s.approval_date, s.total_earnings
ORDER BY s.total_earnings DESC;
```

**Sample Output:**

| Supplier ID | Business Name | Email | Contact | Status | Approved Date | Total Products | Approved Products | Pending Products | Total Sales | Total Earnings | Avg Product Rating |
|-------------|---------------|-------|---------|--------|---------------|----------------|-------------------|------------------|-------------|----------------|-------------------|
| 1 | Style Up Official Store | supplier@styleup.com | +1234567890 | APPROVED | 2024-01-10 | 45 | 42 | 3 | 1,250 | $45,678.90 | 4.5 |
| 2 | Fashion Hub | sajid@gmail.com | +1234567891 | APPROVED | 2024-01-15 | 28 | 25 | 3 | 680 | $23,456.70 | 4.2 |

**Business Insights:**
- Identify top-performing suppliers
- Monitor supplier approval status
- Track product approval rates
- Evaluate supplier quality through ratings
- Make partnership decisions based on performance

---

## MODULE 2: PRODUCT MANAGEMENT REPORTS

### Report 2.1: Product Inventory and Sales Report

**Purpose:** Monitor product performance and inventory levels for restocking decisions.

**SQL Query:**
```sql
SELECT 
    p.product_id AS 'Product ID',
    p.product_name AS 'Product Name',
    c.category_name AS 'Category',
    s.business_name AS 'Supplier',
    p.price AS 'Current Price',
    p.original_price AS 'Original Price',
    p.discount_percentage AS 'Discount %',
    p.stock_quantity AS 'Stock Qty',
    p.sales_count AS 'Total Sales',
    (p.price * p.sales_count) AS 'Revenue Generated',
    COUNT(DISTINCT pi.image_id) AS 'Images',
    AVG(pr.rating) AS 'Avg Rating',
    COUNT(DISTINCT pr.review_id) AS 'Total Reviews',
    p.status AS 'Status',
    p.approval_status AS 'Approval Status'
FROM products p
INNER JOIN category c ON p.category_id = c.category_id
INNER JOIN supplier s ON p.supplier_id = s.supplier_id
LEFT JOIN product_images pi ON p.product_id = pi.product_id
LEFT JOIN product_review pr ON p.product_id = pr.product_id
GROUP BY p.product_id, p.product_name, c.category_name, s.business_name, 
         p.price, p.original_price, p.discount_percentage, p.stock_quantity, 
         p.sales_count, p.status, p.approval_status
ORDER BY p.sales_count DESC;
```

**Sample Output:**

| Product ID | Product Name | Category | Supplier | Current Price | Original Price | Discount % | Stock Qty | Total Sales | Revenue Generated | Images | Avg Rating | Total Reviews | Status | Approval Status |
|------------|--------------|----------|----------|---------------|----------------|------------|-----------|-------------|-------------------|--------|------------|---------------|--------|-----------------|
| 15 | Blue Summer Dress | Fashion | Style Up Official | $49.99 | $79.99 | 37.50 | 45 | 156 | $7,798.44 | 6 | 4.8 | 42 | ACTIVE | APPROVED |
| 23 | Modern Wall Art | Paintings | Fashion Hub | $129.99 | $149.99 | 13.33 | 12 | 89 | $11,569.11 | 5 | 4.5 | 28 | ACTIVE | APPROVED |
| 8 | Leather Wallet | Accessories | Style Up Official | $29.99 | $39.99 | 25.00 | 8 | 78 | $2,339.22 | 4 | 4.2 | 15 | ACTIVE | APPROVED |

**Business Insights:**
- Identify best-selling products
- Monitor low stock items for restocking
- Evaluate discount effectiveness
- Track product performance by category
- Identify products needing more reviews

---

### Report 2.2: Product Review Analysis Report

**Purpose:** Analyze customer feedback for product quality improvement.

**SQL Query:**
```sql
SELECT 
    p.product_id AS 'Product ID',
    p.product_name AS 'Product Name',
    c.category_name AS 'Category',
    COUNT(pr.review_id) AS 'Total Reviews',
    AVG(pr.rating) AS 'Average Rating',
    SUM(CASE WHEN pr.rating = 5 THEN 1 ELSE 0 END) AS '5 Stars',
    SUM(CASE WHEN pr.rating = 4 THEN 1 ELSE 0 END) AS '4 Stars',
    SUM(CASE WHEN pr.rating = 3 THEN 1 ELSE 0 END) AS '3 Stars',
    SUM(CASE WHEN pr.rating = 2 THEN 1 ELSE 0 END) AS '2 Stars',
    SUM(CASE WHEN pr.rating = 1 THEN 1 ELSE 0 END) AS '1 Star',
    ROUND((SUM(CASE WHEN pr.rating >= 4 THEN 1 ELSE 0 END) / COUNT(pr.review_id) * 100), 2) AS 'Positive %',
    p.sales_count AS 'Total Sales'
FROM products p
INNER JOIN category c ON p.category_id = c.category_id
LEFT JOIN product_review pr ON p.product_id = pr.product_id
WHERE p.approval_status = 'APPROVED'
GROUP BY p.product_id, p.product_name, c.category_name, p.sales_count
HAVING COUNT(pr.review_id) > 0
ORDER BY AVG(pr.rating) DESC, COUNT(pr.review_id) DESC;
```

**Sample Output:**

| Product ID | Product Name | Category | Total Reviews | Average Rating | 5 Stars | 4 Stars | 3 Stars | 2 Stars | 1 Star | Positive % | Total Sales |
|------------|--------------|----------|---------------|----------------|---------|---------|---------|---------|--------|------------|-------------|
| 15 | Blue Summer Dress | Fashion | 42 | 4.8 | 38 | 3 | 1 | 0 | 0 | 97.62 | 156 |
| 23 | Modern Wall Art | Paintings | 28 | 4.5 | 20 | 6 | 2 | 0 | 0 | 92.86 | 89 |
| 8 | Leather Wallet | Accessories | 15 | 4.2 | 10 | 3 | 1 | 1 | 0 | 86.67 | 78 |

**Business Insights:**
- Identify highly-rated products for promotion
- Detect products with negative reviews for improvement
- Monitor customer satisfaction trends
- Evaluate review-to-sales ratio
- Make product quality decisions

---

## MODULE 3: ORDER & PAYMENT MANAGEMENT REPORTS

### Report 3.1: Monthly Sales Report

**Purpose:** Track sales performance for revenue analysis and forecasting.

**SQL Query:**
```sql
SELECT 
    o.order_id AS 'Order ID',
    o.order_number AS 'Order Number',
    c.customer_id AS 'Customer ID',
    c.full_name AS 'Customer Name',
    DATE_FORMAT(o.order_date, '%Y-%m') AS 'Month',
    p.product_id AS 'Product ID',
    p.product_name AS 'Product Name',
    cat.category_name AS 'Category',
    oi.quantity AS 'Qty',
    oi.price AS 'Unit Price',
    (oi.quantity * oi.price) AS 'Amount Sales',
    o.status AS 'Order Status',
    pay.payment_status AS 'Payment Status'
FROM orders o
INNER JOIN customer c ON o.customer_id = c.customer_id
INNER JOIN order_item oi ON o.order_id = oi.order_id
INNER JOIN products p ON oi.product_id = p.product_id
INNER JOIN category cat ON p.category_id = cat.category_id
LEFT JOIN payment pay ON o.order_id = pay.order_id
WHERE o.order_date >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
ORDER BY o.order_date DESC, o.order_id;
```

**Sample Output:**

| Order ID | Order Number | Customer ID | Customer Name | Month | Product ID | Product Name | Category | Qty | Unit Price | Amount Sales | Order Status | Payment Status |
|----------|--------------|-------------|---------------|-------|------------|--------------|----------|-----|------------|--------------|--------------|----------------|
| 45 | ORD-2024-0045 | 1 | John Customer | 2024-02 | 15 | Blue Summer Dress | Fashion | 2 | $49.99 | $99.98 | DELIVERED | COMPLETED |
| 45 | ORD-2024-0045 | 1 | John Customer | 2024-02 | 8 | Leather Wallet | Accessories | 1 | $29.99 | $29.99 | DELIVERED | COMPLETED |
| 44 | ORD-2024-0044 | 2 | Sarah Johnson | 2024-02 | 23 | Modern Wall Art | Paintings | 1 | $129.99 | $129.99 | SHIPPED | COMPLETED |

**Summary Statistics:**
```sql
SELECT 
    DATE_FORMAT(o.order_date, '%Y-%m') AS 'Month',
    COUNT(DISTINCT o.order_id) AS 'Total Orders',
    COUNT(DISTINCT o.customer_id) AS 'Unique Customers',
    SUM(oi.quantity) AS 'Total Items Sold',
    SUM(oi.quantity * oi.price) AS 'Total Revenue',
    AVG(o.total_amount) AS 'Average Order Value'
FROM orders o
INNER JOIN order_item oi ON o.order_id = oi.order_id
WHERE o.order_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
GROUP BY DATE_FORMAT(o.order_date, '%Y-%m')
ORDER BY Month DESC;
```

**Business Insights:**
- Track monthly revenue trends
- Identify peak sales periods
- Monitor customer purchasing patterns
- Evaluate product category performance
- Forecast future sales

---

### Report 3.2: Payment Status and Method Report

**Purpose:** Monitor payment transactions for financial reconciliation.

**SQL Query:**
```sql
SELECT 
    p.payment_id AS 'Payment ID',
    o.order_number AS 'Order Number',
    c.full_name AS 'Customer Name',
    pm.payment_type AS 'Payment Method',
    CONCAT('****', pm.card_last_four) AS 'Card Number',
    p.subtotal AS 'Amount',
    p.payment_status AS 'Payment Status',
    p.payment_date AS 'Payment Date',
    o.status AS 'Order Status',
    CASE 
        WHEN p.payment_status = 'COMPLETED' AND o.status = 'DELIVERED' THEN 'Success'
        WHEN p.payment_status = 'FAILED' THEN 'Failed'
        WHEN p.payment_status = 'REFUNDED' THEN 'Refunded'
        ELSE 'Pending'
    END AS 'Transaction Status'
FROM payment p
INNER JOIN orders o ON p.order_id = o.order_id
INNER JOIN customer c ON o.customer_id = c.customer_id
INNER JOIN payment_method pm ON p.payment_method_id = pm.payment_method_id
ORDER BY p.payment_date DESC;
```

**Sample Output:**

| Payment ID | Order Number | Customer Name | Payment Method | Card Number | Amount | Payment Status | Payment Date | Order Status | Transaction Status |
|------------|--------------|---------------|----------------|-------------|--------|----------------|--------------|--------------|-------------------|
| 23 | ORD-2024-0045 | John Customer | CREDIT_CARD | ****4532 | $129.97 | COMPLETED | 2024-02-15 14:30:00 | DELIVERED | Success |
| 22 | ORD-2024-0044 | Sarah Johnson | DEBIT_CARD | ****8765 | $129.99 | COMPLETED | 2024-02-14 10:20:00 | SHIPPED | Success |
| 21 | ORD-2024-0043 | Mike Wilson | PAYPAL | N/A | $89.99 | COMPLETED | 2024-02-10 16:45:00 | DELIVERED | Success |

**Payment Summary:**
```sql
SELECT 
    pm.payment_type AS 'Payment Method',
    COUNT(p.payment_id) AS 'Total Transactions',
    SUM(CASE WHEN p.payment_status = 'COMPLETED' THEN 1 ELSE 0 END) AS 'Successful',
    SUM(CASE WHEN p.payment_status = 'FAILED' THEN 1 ELSE 0 END) AS 'Failed',
    SUM(CASE WHEN p.payment_status = 'REFUNDED' THEN 1 ELSE 0 END) AS 'Refunded',
    SUM(CASE WHEN p.payment_status = 'COMPLETED' THEN p.subtotal ELSE 0 END) AS 'Total Amount'
FROM payment p
INNER JOIN payment_method pm ON p.payment_method_id = pm.payment_method_id
GROUP BY pm.payment_type
ORDER BY COUNT(p.payment_id) DESC;
```

**Business Insights:**
- Monitor payment success rates
- Track preferred payment methods
- Identify failed transactions for follow-up
- Reconcile financial records
- Detect payment fraud patterns

---

## MODULE 4: ADMIN MANAGEMENT REPORTS

### Report 4.1: System Activity Log Report

**Purpose:** Monitor system activities for security and audit purposes.

**SQL Query:**
```sql
SELECT 
    al.log_id AS 'Log ID',
    a.name AS 'Admin Name',
    al.action_type AS 'Action Type',
    al.description AS 'Description',
    COALESCE(u.email, 'N/A') AS 'Affected User',
    COALESCE(o.order_number, 'N/A') AS 'Order Number',
    al.timestamp AS 'Timestamp',
    DATE_FORMAT(al.timestamp, '%Y-%m-%d') AS 'Date',
    DATE_FORMAT(al.timestamp, '%H:%i:%s') AS 'Time'
FROM activity_logs al
LEFT JOIN admin a ON al.admin_id = a.admin_id
LEFT JOIN users u ON al.user_id = u.user_id
LEFT JOIN orders o ON al.order_id = o.order_id
ORDER BY al.timestamp DESC
LIMIT 50;
```

**Sample Output:**

| Log ID | Admin Name | Action Type | Description | Affected User | Order Number | Timestamp | Date | Time |
|--------|------------|-------------|-------------|---------------|--------------|-----------|------|------|
| 156 | Admin One | PRODUCT_APPROVED | Approved product: Blue Summer Dress | supplier@styleup.com | N/A | 2024-02-15 10:30:00 | 2024-02-15 | 10:30:00 |
| 155 | Admin Two | ORDER_STATUS_CHANGED | Changed order status to SHIPPED | customer@styleup.com | ORD-2024-0045 | 2024-02-15 09:15:00 | 2024-02-15 | 09:15:00 |
| 154 | Admin One | SUPPLIER_APPROVED | Approved supplier: Fashion Hub | sajid@gmail.com | N/A | 2024-02-14 14:20:00 | 2024-02-14 | 14:20:00 |

**Activity Summary:**
```sql
SELECT 
    al.action_type AS 'Action Type',
    COUNT(*) AS 'Total Actions',
    COUNT(DISTINCT al.admin_id) AS 'Admins Involved',
    MIN(al.timestamp) AS 'First Occurrence',
    MAX(al.timestamp) AS 'Last Occurrence'
FROM activity_logs al
WHERE al.timestamp >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY al.action_type
ORDER BY COUNT(*) DESC;
```

**Business Insights:**
- Track admin activities for accountability
- Monitor system changes
- Audit security events
- Identify unusual patterns
- Maintain compliance records

---

### Report 4.2: Pending Approvals Report

**Purpose:** Track pending items requiring admin action for workflow management.

**SQL Query:**
```sql
SELECT 
    'Product' AS 'Item Type',
    p.product_id AS 'Item ID',
    p.product_name AS 'Item Name',
    s.business_name AS 'Submitted By',
    p.approval_status AS 'Status',
    p.created_at AS 'Submitted Date',
    DATEDIFF(CURDATE(), p.created_at) AS 'Days Pending',
    c.category_name AS 'Category',
    p.price AS 'Price'
FROM products p
INNER JOIN supplier s ON p.supplier_id = s.supplier_id
INNER JOIN category c ON p.category_id = c.category_id
WHERE p.approval_status = 'PENDING'

UNION ALL

SELECT 
    'Supplier' AS 'Item Type',
    s.supplier_id AS 'Item ID',
    s.business_name AS 'Item Name',
    u.email AS 'Submitted By',
    s.approval_status AS 'Status',
    u.created_at AS 'Submitted Date',
    DATEDIFF(CURDATE(), u.created_at) AS 'Days Pending',
    'N/A' AS 'Category',
    NULL AS 'Price'
FROM supplier s
INNER JOIN users u ON s.user_id = u.user_id
WHERE s.approval_status = 'PENDING'

ORDER BY `Days Pending` DESC;
```

**Sample Output:**

| Item Type | Item ID | Item Name | Submitted By | Status | Submitted Date | Days Pending | Category | Price |
|-----------|---------|-----------|--------------|--------|----------------|--------------|----------|-------|
| Product | 67 | Red Evening Gown | Style Up Official | PENDING | 2024-02-10 | 5 | Fashion | $149.99 |
| Product | 68 | Abstract Canvas | Fashion Hub | PENDING | 2024-02-12 | 3 | Paintings | $89.99 |
| Supplier | 5 | New Fashion Store | newfashion@email.com | PENDING | 2024-02-13 | 2 | N/A | NULL |

**Business Insights:**
- Prioritize pending approvals by age
- Monitor approval workflow efficiency
- Identify bottlenecks in approval process
- Ensure timely supplier onboarding
- Track product approval rates

---

## VISUAL REPORTS (Charts and Diagrams)

### Chart 1: Monthly Sales Trend (Line Chart)

**Data Query:**
```sql
SELECT 
    DATE_FORMAT(order_date, '%Y-%m') AS month,
    SUM(total_amount) AS revenue,
    COUNT(order_id) AS orders
FROM orders
WHERE order_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
GROUP BY DATE_FORMAT(order_date, '%Y-%m')
ORDER BY month;
```

**Chart Description:**
- X-axis: Months (Jan 2023 - Feb 2024)
- Y-axis: Revenue ($)
- Line shows revenue trend over time
- Helps identify seasonal patterns

---

### Chart 2: Sales by Category (Pie Chart)

**Data Query:**
```sql
SELECT 
    c.category_name,
    SUM(oi.quantity * oi.price) AS total_sales,
    COUNT(DISTINCT oi.order_id) AS orders
FROM order_item oi
INNER JOIN products p ON oi.product_id = p.product_id
INNER JOIN category c ON p.category_id = c.category_id
INNER JOIN orders o ON oi.order_id = o.order_id
WHERE o.order_date >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
GROUP BY c.category_name;
```

**Chart Description:**
- Fashion: 45%
- Paintings: 25%
- Decorations: 15%
- Accessories: 10%
- Furniture: 5%

---

### Chart 3: Customer Growth (Bar Chart)

**Data Query:**
```sql
SELECT 
    DATE_FORMAT(created_at, '%Y-%m') AS month,
    COUNT(*) AS new_customers
FROM users
WHERE role = 'CUSTOMER'
AND created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
GROUP BY DATE_FORMAT(created_at, '%Y-%m')
ORDER BY month;
```

**Chart Description:**
- X-axis: Months
- Y-axis: Number of new customers
- Bars show customer acquisition trend

---

### Chart 4: Payment Method Distribution (Pie Chart)

**Data Query:**
```sql
SELECT 
    pm.payment_type,
    COUNT(p.payment_id) AS transactions,
    SUM(p.subtotal) AS total_amount
FROM payment p
INNER JOIN payment_method pm ON p.payment_method_id = pm.payment_method_id
WHERE p.payment_status = 'COMPLETED'
GROUP BY pm.payment_type;
```

**Chart Description:**
- Credit Card: 50%
- Debit Card: 30%
- PayPal: 15%
- Cash on Delivery: 5%

---

### Diagram: Order Processing Flow

```
Customer → Add to Cart → Checkout → Select Address → Choose Payment Method → 
Process Payment → Create Order → Update Stock → Send Notification → 
Order Fulfillment → Delivery → Customer Review
```

---

## Report Usage Guidelines

### For Management:
1. **Daily:** Check Pending Approvals Report
2. **Weekly:** Review Sales Performance and Customer Activity
3. **Monthly:** Analyze Sales Trends and Revenue Reports
4. **Quarterly:** Evaluate Supplier Performance and Product Reviews

### For Decision Making:
- **Inventory:** Use Product Inventory Report for restocking
- **Marketing:** Use Customer Activity Report for campaigns
- **Quality:** Use Product Review Analysis for improvements
- **Finance:** Use Payment Status Report for reconciliation
- **Operations:** Use Activity Logs for security monitoring

---

*These reports provide comprehensive business intelligence for the Style Up E-Commerce System, enabling data-driven decision making across all modules.*
