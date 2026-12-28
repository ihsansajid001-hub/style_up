-- Brings a style_up_db database created from erd-schema.sql up to date with the API.
-- Safe to run more than once. Only adds columns and relaxes NULL rules; deletes no data.
-- Needs MariaDB (included in XAMPP), because of IF NOT EXISTS on columns.
--
--   mysql -u root -p style_up_db < backend/database/upgrade.sql

-- Discounts
ALTER TABLE products
    ADD COLUMN IF NOT EXISTS original_price DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS discount_percentage DECIMAL(5,2) NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL;

-- Order notes and tracking
ALTER TABLE orders
    ADD COLUMN IF NOT EXISTS cancellation_reason TEXT NULL,
    ADD COLUMN IF NOT EXISTS refund_reason TEXT NULL,
    ADD COLUMN IF NOT EXISTS supplier_notes TEXT NULL,
    ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS carrier VARCHAR(100) NULL;

-- Notifications: older setups used "type", the ERD uses "notification_type".
-- The API uses notification_type; "type" is kept so old rows can be copied over.
ALTER TABLE notifications
    ADD COLUMN IF NOT EXISTS notification_type VARCHAR(50) NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS type VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS title VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS order_id INT NULL,
    ADD COLUMN IF NOT EXISTS product_id INT NULL;
ALTER TABLE notifications
    MODIFY COLUMN type VARCHAR(50) NULL,
    MODIFY COLUMN title VARCHAR(255) NULL,
    MODIFY COLUMN user_id INT NULL;
UPDATE notifications SET notification_type = type
    WHERE notification_type = '' AND type IS NOT NULL;

-- Categories in the trash
ALTER TABLE trash ADD COLUMN IF NOT EXISTS category_id INT NULL;
