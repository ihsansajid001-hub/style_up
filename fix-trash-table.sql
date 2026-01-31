-- Fix trash table foreign keys
-- Drop incorrect foreign keys
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS trash_ibfk_1;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS trash_ibfk_2;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS trash_ibfk_3;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS trash_ibfk_4;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS fk_trash_user;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS fk_trash_deleted_by;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS fk_trash_order;
ALTER TABLE trash DROP FOREIGN KEY IF EXISTS fk_trash_product;

-- Add correct foreign keys
ALTER TABLE trash 
ADD CONSTRAINT fk_trash_user 
FOREIGN KEY (user_id) REFERENCES users(user_id) 
ON DELETE SET NULL;

ALTER TABLE trash 
ADD CONSTRAINT fk_trash_deleted_by 
FOREIGN KEY (deleted_by) REFERENCES admin(admin_id) 
ON DELETE SET NULL;

ALTER TABLE trash 
ADD CONSTRAINT fk_trash_order 
FOREIGN KEY (order_id) REFERENCES `order`(order_id) 
ON DELETE SET NULL;

ALTER TABLE trash 
ADD CONSTRAINT fk_trash_product 
FOREIGN KEY (product_id) REFERENCES products(product_id) 
ON DELETE SET NULL;
