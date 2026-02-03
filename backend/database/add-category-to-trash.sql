-- Add category_id column to trash table
-- This allows soft deletion of categories

USE style_up_db;

-- Add category_id column if it doesn't exist
ALTER TABLE trash 
ADD COLUMN IF NOT EXISTS category_id INT NULL AFTER product_id,
ADD FOREIGN KEY IF NOT EXISTS (category_id) REFERENCES category(category_id) ON DELETE SET NULL,
ADD INDEX IF NOT EXISTS idx_category_id (category_id);

-- Success message
SELECT 'Category support added to trash table!' as message;
