-- Create customer account directly in database
-- Email: customer@styleup.com
-- Password: customer123

-- Insert user account
INSERT INTO users (email, password, role, status, created_at) 
VALUES (
    'customer@styleup.com',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'CUSTOMER',
    'ACTIVE',
    NOW()
);

-- Get the user_id (will be the last inserted ID)
SET @user_id = LAST_INSERT_ID();

-- Insert customer record
INSERT INTO customer (full_name, email, phone, user_id) 
VALUES (
    'John Customer',
    'customer@styleup.com',
    '+1234567890',
    @user_id
);

-- Get the customer_id
SET @customer_id = LAST_INSERT_ID();

-- Create shopping cart
INSERT INTO cart (customer_id, created_at) 
VALUES (@customer_id, NOW());

-- Create default address
INSERT INTO address (address_line, city, state, postal_code, country, is_default, user_id) 
VALUES (
    '123 Main Street',
    'New York',
    'NY',
    '10001',
    'USA',
    TRUE,
    @user_id
);

-- Verify the customer was created
SELECT 
    u.user_id,
    u.email,
    u.role,
    c.customer_id,
    c.full_name
FROM users u
INNER JOIN customer c ON u.user_id = c.user_id
WHERE u.email = 'customer@styleup.com';
