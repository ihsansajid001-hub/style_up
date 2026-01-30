# 🔐 LOGIN SYSTEM - How It Works

## One Login Page for Both Customer and Supplier

---

## 🎯 How It Works

### Same Login Page for Everyone

**URL:** http://localhost:5174/login

**Both Customer and Supplier use the SAME login page!**

```
┌─────────────────────────────────────┐
│         LOGIN PAGE                  │
│  (http://localhost:5174/login)      │
│                                     │
│  Email:    [____________]           │
│  Password: [____________]           │
│                                     │
│  [Sign In]                          │
└─────────────────────────────────────┘
         ↓
    Backend checks role
         ↓
    ┌─────────┴─────────┐
    ↓                   ↓
CUSTOMER            SUPPLIER
    ↓                   ↓
User Profile    Supplier Dashboard
```

---

## 🔄 Login Flow

### Step 1: User Enters Credentials
```
User goes to: http://localhost:5174/login
User enters: email + password
User clicks: "Sign In"
```

### Step 2: Backend Checks Database
```php
// Backend checks users table
SELECT * FROM users WHERE email = ?

// Gets user role from database:
- role = 'CUSTOMER' → Customer account
- role = 'SUPPLIER' → Supplier account
```

### Step 3: Frontend Redirects Based on Role
```javascript
if (user.role === 'SUPPLIER') {
  // Redirect to Supplier Dashboard
  navigate('supplier-dashboard');
} else if (user.role === 'CUSTOMER') {
  // Redirect to User Profile
  navigate('user-profile');
}
```

---

## 👤 Customer Login

**Credentials:**
```
Email:    customer@styleup.com
Password: customer123
```

**What Happens:**
1. Login at: http://localhost:5174/login
2. Backend finds: `role = 'CUSTOMER'` in database
3. Frontend redirects to: **User Profile Page**
4. Customer can:
   - Browse products
   - Place orders
   - Track orders
   - View order history

---

## 🏪 Supplier Login

**Credentials:**
```
Email:    supplier@styleup.com
Password: sup12345
```

**What Happens:**
1. Login at: http://localhost:5174/login (SAME PAGE!)
2. Backend finds: `role = 'SUPPLIER'` in database
3. Frontend redirects to: **Supplier Dashboard**
4. Supplier can:
   - Manage products
   - View orders
   - Update order status
   - View analytics

---

## 🗄️ Database Structure

### Users Table
```sql
CREATE TABLE users (
    user_id INT PRIMARY KEY,
    email VARCHAR(255),
    password VARCHAR(255),
    role ENUM('CUSTOMER', 'SUPPLIER'),  ← This determines where they go!
    status ENUM('ACTIVE', 'INACTIVE')
)
```

### Customer Table (linked to users)
```sql
CREATE TABLE customer (
    customer_id INT PRIMARY KEY,
    full_name VARCHAR(255),
    user_id INT,  ← Links to users table
    FOREIGN KEY (user_id) REFERENCES users(user_id)
)
```

### Supplier Table (linked to users)
```sql
CREATE TABLE supplier (
    supplier_id INT PRIMARY KEY,
    business_name VARCHAR(255),
    user_id INT,  ← Links to users table
    approval_status ENUM('PENDING', 'APPROVED', 'REJECTED'),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
)
```

---

## 🎨 Visual Flow

```
                    LOGIN PAGE
                        ↓
            Enter email + password
                        ↓
                  Click "Sign In"
                        ↓
            Backend checks database
                        ↓
        ┌───────────────┴───────────────┐
        ↓                               ↓
    CUSTOMER                        SUPPLIER
    (role = 'CUSTOMER')            (role = 'SUPPLIER')
        ↓                               ↓
    User Profile                  Supplier Dashboard
        ↓                               ↓
    - Browse products              - Manage products
    - Place orders                 - View orders
    - Track orders                 - Update status
    - View history                 - View analytics
```

---

## ✅ Key Points

1. **ONE login page** for everyone: http://localhost:5174/login

2. **Role stored in database** determines where you go:
   - `CUSTOMER` → User Profile
   - `SUPPLIER` → Supplier Dashboard

3. **No separate login pages** needed

4. **Automatic redirection** based on role

5. **Same authentication system** for both

---

## 🧪 Test It Yourself

### Test Customer Login:
```bash
1. Go to: http://localhost:5174/login
2. Email: customer@styleup.com
3. Password: customer123
4. Click: Sign In
5. Result: Redirected to User Profile ✅
```

### Test Supplier Login:
```bash
1. Go to: http://localhost:5174/login  (SAME PAGE!)
2. Email: supplier@styleup.com
3. Password: sup12345
4. Click: Sign In
5. Result: Redirected to Supplier Dashboard ✅
```

---

## 🔒 Security

### Password Hashing
```php
// Passwords are hashed with bcrypt
$hashed = password_hash($password, PASSWORD_DEFAULT);

// Verification
if (password_verify($input_password, $stored_hash)) {
    // Login successful
}
```

### JWT Tokens
```javascript
// Token stored in localStorage
{
  user: { id, email, name, accountType },
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  expiresAt: 1738281600000
}
```

### Role-Based Access
```javascript
// Frontend checks user role
if (user.accountType === 'supplier') {
  // Show supplier features
} else {
  // Show customer features
}
```

---

## 📝 Summary

**The system is designed to:**
- ✅ Use ONE login page for all users
- ✅ Determine role from database
- ✅ Redirect automatically based on role
- ✅ Provide role-specific features
- ✅ Maintain security with JWT tokens

**You don't need separate login pages!**

The role in the database (`CUSTOMER` or `SUPPLIER`) determines everything:
- Where they're redirected
- What features they see
- What actions they can perform

---

## 🎊 It's Already Working!

The system is already set up correctly:
- ✅ One login page
- ✅ Role-based redirection
- ✅ Customer → User Profile
- ✅ Supplier → Supplier Dashboard

**Just create the accounts and login!**

Run: `CREATE_SAMPLE_ORDERS.bat` to create customer account
Then login at: http://localhost:5174/login

---

**Last Updated:** January 30, 2026
