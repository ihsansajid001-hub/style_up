-- Add columns for order comments/notes
ALTER TABLE orders 
ADD COLUMN cancellation_reason TEXT NULL AFTER status,
ADD COLUMN refund_reason TEXT NULL AFTER cancellation_reason,
ADD COLUMN supplier_notes TEXT NULL AFTER refund_reason;

SELECT 'Order comment columns added successfully!' as message;
