-- Payments through Stripe, orders without an account, prices in euros

-- An order keeps the name and address it was placed with. Guests have no customer row,
-- and changing or deleting a saved address no longer changes old orders.
ALTER TABLE orders ALTER COLUMN customer_id DROP NOT NULL;
ALTER TABLE orders ALTER COLUMN address_id DROP NOT NULL;
ALTER TABLE orders
    ADD COLUMN contact_name VARCHAR(255),
    ADD COLUMN contact_email VARCHAR(255),
    ADD COLUMN contact_phone VARCHAR(20),
    ADD COLUMN address_line TEXT,
    ADD COLUMN city VARCHAR(100),
    ADD COLUMN state VARCHAR(100),
    ADD COLUMN postal_code VARCHAR(20),
    ADD COLUMN country VARCHAR(100);

UPDATE orders SET contact_name = c.full_name, contact_email = c.email, contact_phone = c.phone
FROM customer c WHERE c.customer_id = orders.customer_id;
UPDATE orders SET address_line = a.address_line, city = a.city, state = a.state, postal_code = a.postal_code, country = a.country
FROM address a WHERE a.address_id = orders.address_id;

ALTER TABLE orders ALTER COLUMN contact_email SET NOT NULL;
ALTER TABLE orders DROP CONSTRAINT orders_address_id_fkey;
ALTER TABLE orders ADD CONSTRAINT orders_address_id_fkey FOREIGN KEY (address_id) REFERENCES address(address_id) ON DELETE SET NULL;

-- UNPAID: the products are kept aside while the customer is on the payment page
ALTER TABLE orders DROP CONSTRAINT orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
    CHECK (status IN ('UNPAID', 'PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'));

-- Nothing real was sold in dollars, so the demo orders change along
ALTER TABLE orders ALTER COLUMN currency SET DEFAULT 'EUR';
UPDATE orders SET currency = 'EUR';

-- DEMO: orders from before Stripe, no money was ever paid
ALTER TABLE payment ALTER COLUMN payment_method_id DROP NOT NULL;
ALTER TABLE payment
    ADD COLUMN method VARCHAR(20) NOT NULL DEFAULT 'DEMO' CHECK (method IN ('STRIPE', 'CASH_ON_DELIVERY', 'DEMO')),
    ADD COLUMN stripe_session_id VARCHAR(255) UNIQUE,
    ADD COLUMN stripe_payment_id VARCHAR(255) UNIQUE,
    ADD COLUMN expires_at TIMESTAMP(0),
    ADD COLUMN paid_at TIMESTAMP(0);
ALTER TABLE payment ALTER COLUMN method DROP DEFAULT;

-- An order has one open or finished payment at most
CREATE UNIQUE INDEX payment_one_per_order ON payment (order_id) WHERE payment_status IN ('PENDING', 'COMPLETED');

-- Stripe can send the same message more than once
CREATE TABLE stripe_event (
    event_id VARCHAR(255) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    received_at TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
