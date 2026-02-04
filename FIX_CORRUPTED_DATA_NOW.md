# 🔧 Fix Corrupted/Unreal Product Data

## Step 1: Check What's Wrong

Run this to see the actual problem:
```
CHECK_CORRUPTED_DATA.bat
```

This will open: `http://localhost/styleup-api/check-real-products.php`

## What It Shows

The checker will identify:

### ❌ Orphaned Products
- Products that reference a supplier_id that doesn't exist
- Products with no supplier at all
- **These CANNOT be deleted normally** because the supplier doesn't exist

### ❌ Corrupted Data
- Products with negative stock
- Products with invalid prices (0 or negative)
- Products with missing names
- Products with broken relationships

### ❌ Invalid References
- Products pointing to deleted suppliers
- Products with NULL supplier_id
- Products with supplier_id that doesn't match any supplier

## Why "Product Not Found" Error Happens

When you try to delete a product, the backend:
1. Looks up the product ✅
2. Tries to get supplier info to send notification
3. **If supplier doesn't exist** → Query fails
4. Returns "Product not found" ❌

## The Fix

After running `CHECK_CORRUPTED_DATA.bat`, you'll see which products have issues.

### Option 1: Delete Corrupted Products Directly

Create this file: `backend/clean-corrupted-products.php`

```php
<?php
require_once __DIR__ . '/config/database.php';

$db = Database::getInstance()->getConnection();

// Delete orphaned products (no valid supplier)
$stmt = $db->prepare("
    DELETE p FROM products p
    LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
    WHERE s.supplier_id IS NULL
");
$stmt->execute();

echo "Deleted " . $stmt->rowCount() . " orphaned products";
?>
```

### Option 2: Fix the Delete Function

Update `backend/api/admin/products/delete.php` to handle missing suppliers:

```php
// Get product info (even if supplier is missing)
$stmt = $db->prepare("
    SELECT p.*, 
           s.user_id as supplier_user_id, 
           s.business_name as supplier_name
    FROM products p
    LEFT JOIN supplier s ON p.supplier_id = s.supplier_id
    WHERE p.product_id = :product_id
");
```

The LEFT JOIN already handles this, but we need to check if supplier exists before sending notification.

## Quick Fix Script

I'll create a script that:
1. Finds all corrupted products
2. Either fixes them or deletes them
3. Allows you to delete products normally

Run:
```
FIX_CORRUPTED_PRODUCTS.bat
```

This will:
- Find orphaned products
- Delete them from database
- Clean up trash table
- Fix any broken relationships

## After Fixing

1. Run `CHECK_CORRUPTED_DATA.bat` again
2. Should show "✅ No orphaned products"
3. Try deleting a product
4. Should work now!

## Prevention

To prevent this in the future:
- Don't delete suppliers that have products
- Use the trash system for suppliers too
- Add foreign key constraints with CASCADE

---

**Next:** Run `CHECK_CORRUPTED_DATA.bat` to see what's actually wrong with your data.
