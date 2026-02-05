-- Update notifications table to include order_id and product_id
ALTER TABLE notifications 
ADD COLUMN IF NOT EXISTS order_id INT NULL AFTER message,
ADD COLUMN IF NOT EXISTS product_id INT NULL AFTER order_id;

-- Add foreign keys if they don't exist
ALTER TABLE notifications 
ADD CONSTRAINT fk_notifications_order 
FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE;

ALTER TABLE notifications 
ADD CONSTRAINT fk_notifications_product 
FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_order_id ON notifications(order_id);
CREATE INDEX IF NOT EXISTS idx_product_id ON notifications(product_id);
CREATE INDEX IF NOT EXISTS idx_type ON notifications(type);

SELECT 'Notifications table updated successfully!' as message;
