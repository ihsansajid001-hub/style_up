-- Columns the API needs that the first schema did not have.
-- One column per statement: the migration runner skips columns that already exist.

-- Discounts
ALTER TABLE products ADD COLUMN original_price DECIMAL(10,2) NULL;
ALTER TABLE products ADD COLUMN discount_percentage DECIMAL(5,2) NULL;
ALTER TABLE products ADD COLUMN updated_at TIMESTAMP NULL;

-- Order notes and tracking
ALTER TABLE orders ADD COLUMN cancellation_reason TEXT NULL;
ALTER TABLE orders ADD COLUMN refund_reason TEXT NULL;
ALTER TABLE orders ADD COLUMN supplier_notes TEXT NULL;
ALTER TABLE orders ADD COLUMN tracking_number VARCHAR(100) NULL;
ALTER TABLE orders ADD COLUMN carrier VARCHAR(100) NULL;

-- Notifications. Old databases used "type", the API uses "notification_type".
ALTER TABLE notifications ADD COLUMN notification_type VARCHAR(50) NOT NULL DEFAULT '';
ALTER TABLE notifications ADD COLUMN type VARCHAR(50) NULL;
ALTER TABLE notifications ADD COLUMN title VARCHAR(255) NULL;
ALTER TABLE notifications ADD COLUMN order_id INT NULL;
ALTER TABLE notifications ADD COLUMN product_id INT NULL;
ALTER TABLE notifications MODIFY COLUMN type VARCHAR(50) NULL;
ALTER TABLE notifications MODIFY COLUMN title VARCHAR(255) NULL;
ALTER TABLE notifications MODIFY COLUMN user_id INT NULL;
UPDATE notifications SET notification_type = type WHERE notification_type = '' AND type IS NOT NULL;

-- Categories in the trash
ALTER TABLE trash ADD COLUMN category_id INT NULL;
