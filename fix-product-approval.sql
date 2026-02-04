-- Fix all products to be APPROVED and ACTIVE so customers can see them
UPDATE products 
SET approval_status = 'APPROVED', 
    status = 'ACTIVE' 
WHERE approval_status IS NULL 
   OR approval_status != 'APPROVED' 
   OR status != 'ACTIVE';

-- Verify the fix
SELECT 
    approval_status, 
    status,
    COUNT(*) as count
FROM products 
GROUP BY approval_status, status;
