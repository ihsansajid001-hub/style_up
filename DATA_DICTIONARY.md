# Data Dictionary - Style Up E-Commerce System

## Complete Database Schema Documentation

---

### USERS:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| user_id | INT | PK | NO | Unique identifier of user |
| email | VARCHAR(255) | UNIQUE | NO | User email address |
| password | VARCHAR(255) | — | NO | Hashed password |
| first_login | TIMESTAMP | — | YES | First login timestamp |
| role | ENUM('CUSTOMER', 'SUPPLIER') | — | NO | User role type |
| created_at | TIMESTAMP | — | NO | Account creation date |
| status | ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') | — | NO | Account status |
| profile_picture | VARCHAR(255) | — | YES | Profile picture URL |

---

### CUSTOMER:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| customer_id | INT | PK | NO | Unique customer ID |
| full_name | VARCHAR(255) | — | NO | Customer full name |
| phone | VARCHAR(20) | — | YES | Customer phone number |
| dob_date | DATE | — | YES | Date of birth |
| email | VARCHAR(255) | — | NO | Customer email |
| profile_picture | VARCHAR(255) | — | YES | Profile picture URL |
| user_id | INT | FK, UNIQUE | NO | Reference to users table |

---

### SUPPLIER:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| supplier_id | INT | PK | NO | Unique supplier ID |
| business_name | VARCHAR(255) | — | NO | Supplier business name |
| approval_status | ENUM('PENDING', 'APPROVED', 'REJECTED') | — | NO | Supplier approval status |
| contact | VARCHAR(20) | — | YES | Supplier contact number |
| total_products | INT | — | NO | Total products count |
| total_earnings | DECIMAL(10,2) | — | NO | Total earnings amount |
| approval_date | TIMESTAMP | — | YES | Date of approval |
| profile_picture | VARCHAR(255) | — | YES | Profile picture URL |
| user_id | INT | FK, UNIQUE | NO | Reference to users table |

---

### ADDRESS:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| address_id | INT | PK | NO | Unique address ID |
| address_line | TEXT | — | NO | Street address |
| city | VARCHAR(100) | — | NO | City name |
| state | VARCHAR(100) | — | NO | State name |
| postal_code | VARCHAR(20) | — | NO | Postal/ZIP code |
| country | VARCHAR(100) | — | NO | Country name |
| is_default | BOOLEAN | — | NO | Default address flag |
| user_id | INT | FK | NO | Reference to users table |

---

### WISHLIST:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| wishlist_id | INT | PK | NO | Unique wishlist item ID |
| customer_id | INT | FK | NO | Reference to customer table |
| product_id | INT | FK | NO | Reference to products table |
| created_at | TIMESTAMP | — | NO | Date added to wishlist |

---

### CATEGORY:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| category_id | INT | PK | NO | Unique identifier of category |
| category_name | VARCHAR(100) | UNIQUE | NO | Name of category |
| description | TEXT | — | YES | Description of category |
| image_url | VARCHAR(255) | — | YES | Category image URL |
| is_active | BOOLEAN | — | NO | Category active status |
| created_at | TIMESTAMP | — | NO | Category creation date |
| updated_at | TIMESTAMP | — | NO | Last update timestamp |

---

### PRODUCTS:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| product_id | INT | PK | NO | Unique product ID |
| product_name | VARCHAR(255) | — | NO | Product name |
| price | DECIMAL(10,2) | — | NO | Product price |
| original_price | DECIMAL(10,2) | — | YES | Original price before discount |
| discount_percentage | DECIMAL(5,2) | — | YES | Discount percentage |
| stock_quantity | INT | — | NO | Available stock quantity |
| description | TEXT | — | YES | Product description |
| status | ENUM('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK') | — | NO | Product status |
| approval_status | ENUM('PENDING', 'APPROVED', 'REJECTED') | — | NO | Admin approval status |
| sales_count | INT | — | NO | Total sales count |
| created_at | TIMESTAMP | — | NO | Product creation date |
| color | VARCHAR(50) | — | YES | Product color |
| size | VARCHAR(50) | — | YES | Product size |
| category_id | INT | FK | NO | Reference to category table |
| supplier_id | INT | FK | NO | Reference to supplier table |

---

### PRODUCT_IMAGES:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| image_id | INT | PK | NO | Unique image ID |
| image_url | VARCHAR(255) | — | NO | Image URL path |
| is_primary | BOOLEAN | — | NO | Primary image flag |
| display_order | INT | — | NO | Image display order |
| created_at | TIMESTAMP | — | NO | Image upload date |
| product_id | INT | FK | NO | Reference to products table |

**Note:** Maximum 6 images allowed per product.

---

### PRODUCT_REVIEW:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| review_id | INT | PK | NO | Unique review ID |
| comment | TEXT | — | YES | Review comment |
| rating | INT | — | NO | Rating (1-5 stars) |
| review_text | TEXT | — | YES | Detailed review text |
| created_at | TIMESTAMP | — | NO | Review submission date |
| customer_id | INT | FK | NO | Reference to customer table |
| product_id | INT | FK | NO | Reference to products table |

---

### CART:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| cart_id | INT | PK | NO | Unique cart ID |
| customer_id | INT | FK, UNIQUE | NO | Reference to customer table |
| created_at | TIMESTAMP | — | NO | Cart creation date |
| updated_at | TIMESTAMP | — | NO | Last update timestamp |

**Note:** Each customer has one persistent cart.

---

### CART_ITEM:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| cart_item_id | INT | PK | NO | Unique cart item ID |
| quantity | INT | — | NO | Item quantity |
| cart_id | INT | FK | NO | Reference to cart table |
| product_id | INT | FK | NO | Reference to products table |
| added_at | TIMESTAMP | — | NO | Date added to cart |

---

### ORDERS:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| order_id | INT | PK | NO | Unique order ID |
| order_date | TIMESTAMP | — | NO | Order placement date |
| order_number | VARCHAR(50) | UNIQUE | NO | Unique order number |
| total_amount | DECIMAL(10,2) | — | NO | Total order amount |
| status | ENUM('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED') | — | NO | Order status |
| created_at | TIMESTAMP | — | NO | Order creation timestamp |
| shipping_method | VARCHAR(100) | — | YES | Shipping method |
| customer_id | INT | FK | NO | Reference to customer table |
| address_id | INT | FK | NO | Reference to address table |

---

### ORDER_ITEM:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| order_item_id | INT | PK | NO | Unique order item ID |
| quantity | INT | — | NO | Item quantity |
| price | DECIMAL(10,2) | — | NO | Item price at purchase |
| order_id | INT | FK | NO | Reference to orders table |
| product_id | INT | FK | NO | Reference to products table |

---

### PAYMENT_METHOD:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| payment_method_id | INT | PK | NO | Unique payment method ID |
| payment_type | ENUM('CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'CASH_ON_DELIVERY') | — | NO | Payment type |
| card_holder_name | VARCHAR(255) | — | YES | Card holder name |
| card_last_four | VARCHAR(4) | — | YES | Last 4 digits of card |
| expiry_date | VARCHAR(7) | — | YES | Card expiry date |
| is_default | BOOLEAN | — | NO | Default payment method flag |
| created_at | TIMESTAMP | — | NO | Method creation date |
| updated_at | TIMESTAMP | — | NO | Last update timestamp |
| customer_id | INT | FK | NO | Reference to customer table |

**Note:** Supports "Save for later" checkbox feature.

---

### PAYMENT:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| payment_id | INT | PK | NO | Unique payment ID |
| payment_date | TIMESTAMP | — | NO | Payment date |
| payment_status | ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') | — | NO | Payment status |
| refund_amount | DECIMAL(10,2) | — | NO | Refund amount if any |
| created_at | TIMESTAMP | — | NO | Payment creation date |
| subtotal | DECIMAL(10,2) | — | NO | Payment subtotal |
| order_id | INT | FK | NO | Reference to orders table |
| payment_method_id | INT | FK | NO | Reference to payment_method table |

---

### ADMIN:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| admin_id | INT | PK | NO | Unique admin ID |
| name | VARCHAR(255) | — | NO | Admin name |
| email | VARCHAR(255) | UNIQUE | NO | Admin email |
| password | VARCHAR(255) | — | NO | Hashed password |
| profile_picture | VARCHAR(255) | — | YES | Profile picture URL |
| last_login | TIMESTAMP | — | YES | Last login timestamp |
| created_at | TIMESTAMP | — | NO | Account creation date |

**Note:** Separate from users table for security.

---

### ACTIVITY_LOGS:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| log_id | INT | PK | NO | Unique log ID |
| admin_id | INT | FK | YES | Reference to admin table |
| user_id | INT | FK | YES | Reference to users table |
| order_id | INT | FK | YES | Reference to orders table |
| action_type | VARCHAR(100) | — | NO | Type of action performed |
| timestamp | TIMESTAMP | — | NO | Action timestamp |
| description | TEXT | — | YES | Action description |

---

### NOTIFICATIONS:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| notification_id | INT | PK | NO | Unique notification ID |
| notification_type | VARCHAR(50) | — | NO | Type of notification |
| message | TEXT | — | NO | Notification message |
| is_read | BOOLEAN | — | NO | Read status flag |
| created_at | TIMESTAMP | — | NO | Notification creation date |
| user_id | INT | FK | YES | Reference to users table |
| order_id | INT | FK | YES | Reference to orders table |
| product_id | INT | FK | YES | Reference to products table |

---

### TRASH:

| Attribute | Data Type | Key | Null | Description |
|-----------|-----------|-----|------|-------------|
| trash_id | INT | PK | NO | Unique trash item ID |
| order_id | INT | FK | YES | Reference to orders table |
| user_id | INT | FK | YES | Reference to users table |
| product_id | INT | FK | YES | Reference to products table |
| delete_date | TIMESTAMP | — | NO | Deletion date |
| restore_date | TIMESTAMP | — | YES | Restoration date if restored |
| deleted_by | INT | FK | YES | Reference to admin table |

**Note:** Enables soft delete and restore functionality.

---

## Key Constraints Summary

### Primary Keys (PK)
All tables have an auto-incrementing integer primary key for unique identification.

### Foreign Keys (FK)
- **customer.user_id** → users.user_id
- **supplier.user_id** → users.user_id
- **address.user_id** → users.user_id
- **wishlist.customer_id** → customer.customer_id
- **wishlist.product_id** → products.product_id
- **products.category_id** → category.category_id
- **products.supplier_id** → supplier.supplier_id
- **product_images.product_id** → products.product_id
- **product_review.customer_id** → customer.customer_id
- **product_review.product_id** → products.product_id
- **cart.customer_id** → customer.customer_id
- **cart_item.cart_id** → cart.cart_id
- **cart_item.product_id** → products.product_id
- **orders.customer_id** → customer.customer_id
- **orders.address_id** → address.address_id
- **order_item.order_id** → orders.order_id
- **order_item.product_id** → products.product_id
- **payment_method.customer_id** → customer.customer_id
- **payment.order_id** → orders.order_id
- **payment.payment_method_id** → payment_method.payment_method_id
- **activity_logs.admin_id** → admin.admin_id
- **activity_logs.user_id** → users.user_id
- **activity_logs.order_id** → orders.order_id
- **notifications.user_id** → users.user_id
- **notifications.order_id** → orders.order_id
- **notifications.product_id** → products.product_id
- **trash.order_id** → orders.order_id
- **trash.user_id** → users.user_id
- **trash.product_id** → products.product_id
- **trash.deleted_by** → admin.admin_id

### Unique Constraints
- users.email
- customer.user_id
- supplier.user_id
- category.category_name
- orders.order_number
- cart.customer_id
- admin.email
- wishlist (customer_id, product_id)
- cart_item (cart_id, product_id)

---

*This data dictionary provides complete documentation of all database tables, attributes, data types, constraints, and relationships in the Style Up E-Commerce System.*
