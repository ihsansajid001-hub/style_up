-- Every order keeps the amounts it was placed with, so all screens show the same figures.
ALTER TABLE orders ADD COLUMN subtotal DECIMAL(10,2) NULL;
ALTER TABLE orders ADD COLUMN discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00;
ALTER TABLE orders ADD COLUMN shipping_amount DECIMAL(10,2) NULL;
ALTER TABLE orders ADD COLUMN tax_amount DECIMAL(10,2) NULL;
ALTER TABLE orders ADD COLUMN currency CHAR(3) NOT NULL DEFAULT 'USD';

-- An order can contain products from several suppliers.
-- Status and tracking are kept per item, so a supplier only changes their own part.
ALTER TABLE order_item ADD COLUMN product_name VARCHAR(255) NULL;
ALTER TABLE order_item ADD COLUMN status ENUM('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED') NOT NULL DEFAULT 'PENDING';
ALTER TABLE order_item ADD COLUMN tracking_number VARCHAR(100) NULL;
ALTER TABLE order_item ADD COLUMN carrier VARCHAR(100) NULL;

-- Existing orders: fill the new columns from what is already stored.
-- Shipping and tax are split with the rule the shop used when they were placed (8% tax).
UPDATE orders SET subtotal = (SELECT COALESCE(SUM(oi.price * oi.quantity), 0) FROM order_item oi WHERE oi.order_id = orders.order_id)
    WHERE subtotal IS NULL;
UPDATE orders SET tax_amount = LEAST(GREATEST(total_amount - subtotal, 0), ROUND(subtotal * 0.08, 2))
    WHERE tax_amount IS NULL;
UPDATE orders SET shipping_amount = GREATEST(total_amount - subtotal - tax_amount, 0)
    WHERE shipping_amount IS NULL;
UPDATE order_item SET
    status = (SELECT o.status FROM orders o WHERE o.order_id = order_item.order_id),
    tracking_number = (SELECT o.tracking_number FROM orders o WHERE o.order_id = order_item.order_id),
    carrier = (SELECT o.carrier FROM orders o WHERE o.order_id = order_item.order_id),
    product_name = (SELECT p.product_name FROM products p WHERE p.product_id = order_item.product_id)
    WHERE product_name IS NULL;
