# Style Up - Database Integration Guide

## 🎯 WHEN YOU'RE READY TO CONNECT PHP/MySQL

### Step 1: Update API Configuration
Open `/lib/api-service.ts` and change:

```typescript
const API_BASE_URL = 'http://localhost/styleup-backend/api'; // Your actual PHP backend URL
const USE_REAL_API = true; // Change from false to true
```

That's it! Everything will automatically switch from localStorage to your real database.

---

## 📋 PHP Endpoints You Need to Create

### 1. USER MANAGEMENT

#### `api/users/register.php`
- **Method:** POST
- **Input:** `{ name, email, password, accountType, phone, address, city, country }`
- **Output:** `{ success: true/false, user: {...}, error?: "..." }`

#### `api/users/login.php`
- **Method:** POST
- **Input:** `{ email, password }`
- **Output:** `{ success: true/false, user: {...}, error?: "..." }`

#### `api/users/get-all.php`
- **Method:** GET
- **Output:** `{ users: [...] }`

#### `api/users/update.php`
- **Method:** PUT
- **Input:** `{ userId, name?, email?, phone?, address?, status?, ... }`
- **Output:** `{ success: true/false }`

#### `api/users/delete.php`
- **Method:** DELETE
- **Input:** `{ userId }`
- **Output:** `{ success: true/false }`

---

### 2. PRODUCT MANAGEMENT

#### `api/products/get-all.php`
- **Method:** GET
- **Output:** `{ products: [...] }`

#### `api/products/add.php`
- **Method:** POST
- **Input:** `{ name, category, price, description, images, colors, sizes, supplierId, ... }`
- **Output:** `{ success: true/false, productId?: "..." }`

#### `api/products/update.php`
- **Method:** PUT
- **Input:** `{ productId, name?, price?, stock?, ... }`
- **Output:** `{ success: true/false }`

#### `api/products/delete.php`
- **Method:** DELETE
- **Input:** `{ productId }`
- **Output:** `{ success: true/false }`

---

### 3. ORDER MANAGEMENT

#### `api/orders/get-all.php`
- **Method:** GET
- **Output:** `{ orders: [...] }`

#### `api/orders/add.php`
- **Method:** POST
- **Input:** `{ userId, items, total, shippingAddress, ... }`
- **Output:** `{ success: true/false, orderId?: "..." }`

#### `api/orders/update.php`
- **Method:** PUT
- **Input:** `{ orderId, status?, trackingNumber?, ... }`
- **Output:** `{ success: true/false }`

---

### 4. SUPPLIER MANAGEMENT

#### `api/suppliers/get-all.php`
- **Method:** GET
- **Output:** `{ suppliers: [...] }`

#### `api/suppliers/add.php`
- **Method:** POST
- **Input:** `{ name, email, phone, address, category, ... }`
- **Output:** `{ success: true/false }`

#### `api/suppliers/update.php`
- **Method:** PUT
- **Input:** `{ supplierId, ...updates }`
- **Output:** `{ success: true/false }`

#### `api/suppliers/delete.php`
- **Method:** DELETE
- **Input:** `{ supplierId }`
- **Output:** `{ success: true/false }`

---

### 5. ADMIN MANAGEMENT

#### `api/admin/login.php`
- **Method:** POST
- **Input:** `{ email, password }`
- **Output:** `{ success: true/false, admin: {...}, error?: "..." }`

---

### 6. ACTIVITY LOGS

#### `api/activity/log.php`
- **Method:** POST
- **Input:** `{ userId, userName, action, details, ... }`
- **Output:** `{ success: true/false }`

#### `api/activity/get-all.php`
- **Method:** GET
- **Output:** `{ logs: [...] }`

---

## 🗄️ MySQL Database Tables You Need

### Table: `users`
```sql
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    account_type ENUM('user', 'supplier') NOT NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    total_orders INT DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0,
    profile_picture VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `products`
```sql
CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    stock INT DEFAULT 0,
    supplier_id VARCHAR(50),
    status ENUM('active', 'inactive', 'out_of_stock') DEFAULT 'active',
    images JSON,
    colors JSON,
    sizes JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES users(id)
);
```

### Table: `orders`
```sql
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    items JSON NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    shipping_address TEXT,
    tracking_number VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Table: `suppliers`
```sql
CREATE TABLE suppliers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    country VARCHAR(100),
    category VARCHAR(100),
    status ENUM('active', 'inactive') DEFAULT 'active',
    products_supplied INT DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 5.0,
    join_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `admins`
```sql
CREATE TABLE admins (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `activity_logs`
```sql
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50),
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    account_type VARCHAR(50),
    action VARCHAR(100),
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## ✅ Testing Your Connection

1. Create all PHP endpoints listed above
2. Set up MySQL database with the tables
3. Update `/lib/api-service.ts`:
   - Set `API_BASE_URL` to your PHP backend URL
   - Set `USE_REAL_API = true`
4. Test registration → should save to MySQL
5. Check admin dashboard → should load from MySQL
6. Everything syncs in real-time across all devices!

---

## 🔐 Security Notes

1. **Hash passwords** in PHP using `password_hash()` and `password_verify()`
2. **Use prepared statements** to prevent SQL injection
3. **Add CORS headers** in your PHP files:
   ```php
   header('Access-Control-Allow-Origin: *');
   header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
   header('Access-Control-Allow-Headers: Content-Type');
   header('Content-Type: application/json');
   ```
4. **Validate all inputs** on the PHP side
5. **Use sessions or JWT tokens** for authentication

---

## 📞 Support

If you need help with the PHP backend setup, the frontend is 100% ready. Just create the endpoints matching the specs above and flip the switch in `api-service.ts`!
