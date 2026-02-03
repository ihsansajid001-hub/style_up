# SQL Implementation - Style Up E-Commerce System

## Database Schema Implementation

The Style Up system uses MySQL database with 19 interconnected tables organized into four main modules. Below is the complete SQL implementation for all tables.

---

| # | Table Name | SQL Script |
|---|------------|------------|
| 1 | **users** (Base Authentication) | `CREATE TABLE users (`<br>`user_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`email VARCHAR(255) NOT NULL UNIQUE,`<br>`password VARCHAR(255) NOT NULL,`<br>`first_login TIMESTAMP NULL,`<br>`role ENUM('CUSTOMER', 'SUPPLIER') NOT NULL,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',`<br>`profile_picture VARCHAR(255),`<br>`PRIMARY KEY (user_id),`<br>`INDEX idx_email (email),`<br>`INDEX idx_role (role),`<br>`INDEX idx_status (status)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 2 | **customer** (Customer Data) | `CREATE TABLE customer (`<br>`customer_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`full_name VARCHAR(255) NOT NULL,`<br>`phone VARCHAR(20),`<br>`dob_date DATE,`<br>`email VARCHAR(255) NOT NULL,`<br>`profile_picture VARCHAR(255),`<br>`user_id INT(11) NOT NULL UNIQUE,`<br>`PRIMARY KEY (customer_id),`<br>`FOREIGN KEY (user_id) REFERENCES users(user_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_user_id (user_id),`<br>`INDEX idx_email (email)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 3 | **supplier** (Supplier Data) | `CREATE TABLE supplier (`<br>`supplier_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`business_name VARCHAR(255) NOT NULL,`<br>`approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',`<br>`contact VARCHAR(20),`<br>`total_products INT(11) DEFAULT 0,`<br>`total_earnings DECIMAL(10,2) DEFAULT 0.00,`<br>`approval_date TIMESTAMP NULL,`<br>`profile_picture VARCHAR(255),`<br>`user_id INT(11) NOT NULL UNIQUE,`<br>`PRIMARY KEY (supplier_id),`<br>`FOREIGN KEY (user_id) REFERENCES users(user_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_user_id (user_id),`<br>`INDEX idx_approval_status (approval_status)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 4 | **address** (Multiple Saved Addresses) | `CREATE TABLE address (`<br>`address_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`address_line TEXT NOT NULL,`<br>`city VARCHAR(100) NOT NULL,`<br>`state VARCHAR(100) NOT NULL,`<br>`postal_code VARCHAR(20) NOT NULL,`<br>`country VARCHAR(100) NOT NULL,`<br>`is_default BOOLEAN DEFAULT FALSE,`<br>`user_id INT(11) NOT NULL,`<br>`PRIMARY KEY (address_id),`<br>`FOREIGN KEY (user_id) REFERENCES users(user_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_user_id (user_id)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 5 | **wishlist** (Customer Wishlist) | `CREATE TABLE wishlist (`<br>`wishlist_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`customer_id INT(11) NOT NULL,`<br>`product_id INT(11) NOT NULL,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`PRIMARY KEY (wishlist_id),`<br>`FOREIGN KEY (customer_id) REFERENCES customer(customer_id)`<br>`ON DELETE CASCADE,`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE CASCADE,`<br>`UNIQUE KEY unique_wishlist (customer_id, product_id),`<br>`INDEX idx_customer_id (customer_id),`<br>`INDEX idx_product_id (product_id)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 6 | **category** (Product Categories) | `CREATE TABLE category (`<br>`category_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`category_name VARCHAR(100) NOT NULL UNIQUE,`<br>`description TEXT,`<br>`image_url VARCHAR(255),`<br>`is_active BOOLEAN DEFAULT TRUE,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,`<br>`PRIMARY KEY (category_id),`<br>`INDEX idx_category_name (category_name),`<br>`INDEX idx_is_active (is_active)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 7 | **products** (Product Information) | `CREATE TABLE products (`<br>`product_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`product_name VARCHAR(255) NOT NULL,`<br>`price DECIMAL(10,2) NOT NULL,`<br>`original_price DECIMAL(10,2),`<br>`discount_percentage DECIMAL(5,2),`<br>`stock_quantity INT(11) DEFAULT 0,`<br>`description TEXT,`<br>`status ENUM('ACTIVE', 'INACTIVE', 'OUT_OF_STOCK') DEFAULT 'ACTIVE',`<br>`approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',`<br>`sales_count INT(11) DEFAULT 0,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`color VARCHAR(50),`<br>`size VARCHAR(50),`<br>`category_id INT(11) NOT NULL,`<br>`supplier_id INT(11) NOT NULL,`<br>`PRIMARY KEY (product_id),`<br>`FOREIGN KEY (category_id) REFERENCES category(category_id)`<br>`ON DELETE RESTRICT,`<br>`FOREIGN KEY (supplier_id) REFERENCES supplier(supplier_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_category_id (category_id),`<br>`INDEX idx_supplier_id (supplier_id),`<br>`INDEX idx_status (status),`<br>`INDEX idx_approval_status (approval_status),`<br>`INDEX idx_price (price)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 8 | **product_images** (Multiple Images - Max 6) | `CREATE TABLE product_images (`<br>`image_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`image_url VARCHAR(255) NOT NULL,`<br>`is_primary BOOLEAN DEFAULT FALSE,`<br>`display_order INT(11) DEFAULT 0,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`product_id INT(11) NOT NULL,`<br>`PRIMARY KEY (image_id),`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_product_id (product_id),`<br>`INDEX idx_is_primary (is_primary)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`<br><br>**Note:** Maximum 6 images per product enforced at application level. |
| 9 | **product_review** (Customer Reviews) | `CREATE TABLE product_review (`<br>`review_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`comment TEXT,`<br>`rating INT(11) NOT NULL CHECK (rating >= 1 AND rating <= 5),`<br>`review_text TEXT,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`customer_id INT(11) NOT NULL,`<br>`product_id INT(11) NOT NULL,`<br>`PRIMARY KEY (review_id),`<br>`FOREIGN KEY (customer_id) REFERENCES customer(customer_id)`<br>`ON DELETE CASCADE,`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_customer_id (customer_id),`<br>`INDEX idx_product_id (product_id),`<br>`INDEX idx_rating (rating)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 10 | **cart** (Shopping Cart) | `CREATE TABLE cart (`<br>`cart_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`customer_id INT(11) NOT NULL UNIQUE,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,`<br>`PRIMARY KEY (cart_id),`<br>`FOREIGN KEY (customer_id) REFERENCES customer(customer_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_customer_id (customer_id)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`<br><br>**Note:** Each customer has one cart that persists across sessions. |
| 11 | **cart_item** (Cart Items) | `CREATE TABLE cart_item (`<br>`cart_item_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`quantity INT(11) NOT NULL DEFAULT 1,`<br>`cart_id INT(11) NOT NULL,`<br>`product_id INT(11) NOT NULL,`<br>`added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`PRIMARY KEY (cart_item_id),`<br>`FOREIGN KEY (cart_id) REFERENCES cart(cart_id)`<br>`ON DELETE CASCADE,`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE CASCADE,`<br>`UNIQUE KEY unique_cart_item (cart_id, product_id),`<br>`INDEX idx_cart_id (cart_id),`<br>`INDEX idx_product_id (product_id)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 12 | **orders** (Order Information) | `CREATE TABLE orders (`<br>`order_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`order_number VARCHAR(50) NOT NULL UNIQUE,`<br>`total_amount DECIMAL(10,2) NOT NULL,`<br>`status ENUM('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED') DEFAULT 'PENDING',`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`shipping_method VARCHAR(100),`<br>`customer_id INT(11) NOT NULL,`<br>`address_id INT(11) NOT NULL,`<br>`PRIMARY KEY (order_id),`<br>`FOREIGN KEY (customer_id) REFERENCES customer(customer_id)`<br>`ON DELETE RESTRICT,`<br>`FOREIGN KEY (address_id) REFERENCES address(address_id)`<br>`ON DELETE RESTRICT,`<br>`INDEX idx_customer_id (customer_id),`<br>`INDEX idx_address_id (address_id),`<br>`INDEX idx_order_number (order_number),`<br>`INDEX idx_status (status),`<br>`INDEX idx_order_date (order_date)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 13 | **order_item** (Order Items) | `CREATE TABLE order_item (`<br>`order_item_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`quantity INT(11) NOT NULL,`<br>`price DECIMAL(10,2) NOT NULL,`<br>`order_id INT(11) NOT NULL,`<br>`product_id INT(11) NOT NULL,`<br>`PRIMARY KEY (order_item_id),`<br>`FOREIGN KEY (order_id) REFERENCES orders(order_id)`<br>`ON DELETE CASCADE,`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE RESTRICT,`<br>`INDEX idx_order_id (order_id),`<br>`INDEX idx_product_id (product_id)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 14 | **payment_method** (Saved Payment Methods) | `CREATE TABLE payment_method (`<br>`payment_method_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`payment_type ENUM('CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'CASH_ON_DELIVERY') NOT NULL,`<br>`card_holder_name VARCHAR(255),`<br>`card_last_four VARCHAR(4),`<br>`expiry_date VARCHAR(7),`<br>`is_default BOOLEAN DEFAULT FALSE,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,`<br>`customer_id INT(11) NOT NULL,`<br>`PRIMARY KEY (payment_method_id),`<br>`FOREIGN KEY (customer_id) REFERENCES customer(customer_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_customer_id (customer_id)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`<br><br>**Note:** Supports "Save for later" checkbox feature. |
| 15 | **payment** (Payment Transactions) | `CREATE TABLE payment (`<br>`payment_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`payment_status ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',`<br>`refund_amount DECIMAL(10,2) DEFAULT 0.00,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`subtotal DECIMAL(10,2) NOT NULL,`<br>`order_id INT(11) NOT NULL,`<br>`payment_method_id INT(11) NOT NULL,`<br>`PRIMARY KEY (payment_id),`<br>`FOREIGN KEY (order_id) REFERENCES orders(order_id)`<br>`ON DELETE RESTRICT,`<br>`FOREIGN KEY (payment_method_id) REFERENCES payment_method(payment_method_id)`<br>`ON DELETE RESTRICT,`<br>`INDEX idx_order_id (order_id),`<br>`INDEX idx_payment_method_id (payment_method_id),`<br>`INDEX idx_payment_status (payment_status)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 16 | **admin** (Administrator Accounts) | `CREATE TABLE admin (`<br>`admin_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`name VARCHAR(255) NOT NULL,`<br>`email VARCHAR(255) NOT NULL UNIQUE,`<br>`password VARCHAR(255) NOT NULL,`<br>`profile_picture VARCHAR(255),`<br>`last_login TIMESTAMP NULL,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`PRIMARY KEY (admin_id),`<br>`INDEX idx_email (email)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`<br><br>**Note:** Separate from users table for security. |
| 17 | **activity_logs** (System Activity Tracking) | `CREATE TABLE activity_logs (`<br>`log_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`admin_id INT(11),`<br>`user_id INT(11),`<br>`order_id INT(11),`<br>`action_type VARCHAR(100) NOT NULL,`<br>`timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`description TEXT,`<br>`PRIMARY KEY (log_id),`<br>`FOREIGN KEY (admin_id) REFERENCES admin(admin_id)`<br>`ON DELETE SET NULL,`<br>`FOREIGN KEY (user_id) REFERENCES users(user_id)`<br>`ON DELETE SET NULL,`<br>`FOREIGN KEY (order_id) REFERENCES orders(order_id)`<br>`ON DELETE SET NULL,`<br>`INDEX idx_admin_id (admin_id),`<br>`INDEX idx_user_id (user_id),`<br>`INDEX idx_order_id (order_id),`<br>`INDEX idx_action_type (action_type),`<br>`INDEX idx_timestamp (timestamp)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 18 | **notifications** (User Notifications) | `CREATE TABLE notifications (`<br>`notification_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`notification_type VARCHAR(50) NOT NULL,`<br>`message TEXT NOT NULL,`<br>`is_read BOOLEAN DEFAULT FALSE,`<br>`created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`user_id INT(11),`<br>`order_id INT(11),`<br>`product_id INT(11),`<br>`PRIMARY KEY (notification_id),`<br>`FOREIGN KEY (user_id) REFERENCES users(user_id)`<br>`ON DELETE CASCADE,`<br>`FOREIGN KEY (order_id) REFERENCES orders(order_id)`<br>`ON DELETE CASCADE,`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE CASCADE,`<br>`INDEX idx_user_id (user_id),`<br>`INDEX idx_order_id (order_id),`<br>`INDEX idx_product_id (product_id),`<br>`INDEX idx_is_read (is_read),`<br>`INDEX idx_notification_type (notification_type)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |
| 19 | **trash** (Soft Delete System) | `CREATE TABLE trash (`<br>`trash_id INT(11) NOT NULL AUTO_INCREMENT,`<br>`order_id INT(11),`<br>`user_id INT(11),`<br>`product_id INT(11),`<br>`delete_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`<br>`restore_date TIMESTAMP NULL,`<br>`deleted_by INT(11),`<br>`PRIMARY KEY (trash_id),`<br>`FOREIGN KEY (order_id) REFERENCES orders(order_id)`<br>`ON DELETE SET NULL,`<br>`FOREIGN KEY (user_id) REFERENCES users(user_id)`<br>`ON DELETE SET NULL,`<br>`FOREIGN KEY (product_id) REFERENCES products(product_id)`<br>`ON DELETE SET NULL,`<br>`FOREIGN KEY (deleted_by) REFERENCES admin(admin_id)`<br>`ON DELETE SET NULL,`<br>`INDEX idx_order_id (order_id),`<br>`INDEX idx_user_id (user_id),`<br>`INDEX idx_product_id (product_id),`<br>`INDEX idx_delete_date (delete_date)`<br>`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;` |

---

## Database Initialization Data

### Default Admin Accounts
```sql
INSERT INTO admin (name, email, password, created_at) VALUES
('Admin One', 'admin1@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW()),
('Admin Two', 'admin2@styleup.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NOW());
```

### Default Categories
```sql
INSERT INTO category (category_name, description, is_active) VALUES
('Fashion', 'Clothing and fashion accessories', TRUE),
('Paintings', 'Art and paintings collection', TRUE),
('Decorations', 'Home and office decorations', TRUE),
('Accessories', 'Fashion accessories and jewelry', TRUE),
('Furniture', 'Home and office furniture', TRUE);
```

---

## Database Relationships Summary

### User Management Module
- **users** → **customer** (1:1 relationship via user_id)
- **users** → **supplier** (1:1 relationship via user_id)
- **users** → **address** (1:N relationship - multiple addresses per user)
- **customer** → **wishlist** (1:N relationship - multiple wishlist items)

### Product Management Module
- **category** → **products** (1:N relationship - multiple products per category)
- **supplier** → **products** (1:N relationship - supplier owns multiple products)
- **products** → **product_images** (1:N relationship - max 6 images per product)
- **products** → **product_review** (1:N relationship - multiple reviews per product)
- **customer** → **product_review** (1:N relationship - customer writes multiple reviews)

### Order & Payment Management Module
- **customer** → **cart** (1:1 relationship - one cart per customer)
- **cart** → **cart_item** (1:N relationship - multiple items in cart)
- **customer** → **orders** (1:N relationship - multiple orders per customer)
- **orders** → **order_item** (1:N relationship - multiple items per order)
- **address** → **orders** (1:N relationship - address used for multiple orders)
- **customer** → **payment_method** (1:N relationship - multiple saved payment methods)
- **orders** → **payment** (1:1 relationship - one payment per order)
- **payment_method** → **payment** (1:N relationship - payment method used multiple times)

### Admin Management Module
- **admin** → **activity_logs** (1:N relationship - admin performs multiple actions)
- **users** → **notifications** (1:N relationship - user receives multiple notifications)
- **admin** → **trash** (1:N relationship - admin deletes multiple items)

---

## Key Features Implemented

1. **Referential Integrity:** All foreign keys properly configured with CASCADE and SET NULL rules
2. **Data Validation:** CHECK constraints for ratings (1-5), ENUM types for status fields
3. **Indexing:** Strategic indexes on frequently queried columns for performance
4. **Unique Constraints:** Prevent duplicate entries (email, order_number, cart items)
5. **Timestamps:** Automatic tracking of creation and update times
6. **Soft Deletes:** Trash table enables recovery of deleted items
7. **Security:** Password hashing, separate admin table, role-based access

---

*This SQL implementation provides a complete, normalized database structure for the Style Up E-Commerce System with proper relationships, constraints, and data integrity.*
