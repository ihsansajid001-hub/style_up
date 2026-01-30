# Update PendingApproval Component - Instructions

## Changes Needed in `frontend/components/admin/PendingApproval.tsx`

### 1. Update Imports
Replace the imports at the top:

```typescript
// OLD
import { getSuppliers, getProducts, updateSupplier, updateProduct, Supplier, Product } from '../../lib/data-store';

// NEW
import { getPendingProducts, approveProduct, rejectProduct } from '../../lib/admin-api-service';
```

### 2. Update State
Replace the state declarations:

```typescript
// OLD
const [pendingSuppliers, setPendingSuppliers] = useState<Supplier[]>([]);
const [pendingProducts, setPendingProducts] = useState<Product[]>([]);

// NEW
const [pendingSuppliers, setPendingSuppliers] = useState<any[]>([]);
const [pendingProducts, setPendingProducts] = useState<any[]>([]);
const [loading, setLoading] = useState(false);
```

### 3. Update loadPendingItems Function
Replace the entire function:

```typescript
// OLD
const loadPendingItems = () => {
  const suppliers = getSuppliers().filter(s => !s.verified);
  const products = getProducts().filter(p => !p.approved);
  
  setPendingSuppliers(suppliers);
  setPendingProducts(products);
};

// NEW
const loadPendingItems = async () => {
  setLoading(true);
  try {
    // Load pending products from database
    const products = await getPendingProducts();
    setPendingProducts(products);
    
    // Suppliers approval is handled separately
    // For now, we'll keep it empty or load from another endpoint
    setPendingSuppliers([]);
  } catch (error: any) {
    console.error('Failed to load pending items:', error);
    toast.error(error.message || 'Failed to load pending items');
  } finally {
    setLoading(false);
  }
};
```

### 4. Update handleApproveProduct Function
Replace the entire function:

```typescript
// OLD
const handleApproveProduct = (productId: string) => {
  const product = getProducts().find(p => p.id === productId);
  if (!product) return;

  updateProduct(productId, { approved: true });
  
  // ... rest of old code
};

// NEW
const handleApproveProduct = async (productId: number) => {
  try {
    await approveProduct(productId);
    toast.success('Product approved successfully');
    await loadPendingItems(); // Reload the list
    setSelectedProduct(null);
  } catch (error: any) {
    console.error('Failed to approve product:', error);
    toast.error(error.message || 'Failed to approve product');
  }
};
```

### 5. Update handleRejectProduct Function
Replace the entire function:

```typescript
// OLD
const handleRejectProduct = (productId: string) => {
  const product = getProducts().find(p => p.id === productId);
  if (!product) return;

  // ... rest of old code
};

// NEW
const handleRejectProduct = async (productId: number, reason?: string) => {
  try {
    await rejectProduct(productId, reason);
    toast.success('Product rejected');
    await loadPendingItems(); // Reload the list
    setSelectedProduct(null);
  } catch (error: any) {
    console.error('Failed to reject product:', error);
    toast.error(error.message || 'Failed to reject product');
  }
};
```

### 6. Update Product Card Rendering
In the products tab section, update the product card to use database fields:

```typescript
// Update these field mappings:
- product.images[0] → product.main_image
- product.description → product.description
- product.price → product.price
- product.category → product.category_name
- product.supplierId → product.supplier_id
- product.createdAt → product.created_at

// Add supplier name display:
<div className="flex items-center justify-between text-sm">
  <span className="text-muted-foreground flex items-center space-x-1">
    <Store className="w-4 h-4" />
    <span>Supplier:</span>
  </span>
  <span className="text-foreground truncate ml-2">
    {product.supplier_name || 'Unknown'}
  </span>
</div>
```

### 7. Add Loading State
Add loading indicator in the render:

```typescript
{loading && (
  <div className="text-center py-12">
    <div className="inline-block w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    <p className="mt-4 text-muted-foreground">Loading pending items...</p>
  </div>
)}
```

## Complete Updated Component

Due to the size, I'll create a summary of key changes:

1. **Import from admin-api-service** instead of data-store
2. **Use async/await** for all API calls
3. **Handle loading states** properly
4. **Use database field names** (main_image, category_name, supplier_name, etc.)
5. **Add error handling** with try/catch
6. **Show toast notifications** for success/error
7. **Reload data** after approve/reject actions

## Testing

1. Login as admin
2. Have a supplier create a product
3. Go to "Pending Approvals" tab
4. Verify product appears with correct information
5. Click "Approve" - verify success message
6. Verify product disappears from pending list
7. Verify product appears in shop (customer view)
8. Verify supplier receives notification

## Database Fields Reference

### Product Fields from API
- `id` - Product ID
- `name` - Product name
- `description` - Product description
- `price` - Product price
- `quantity` - Stock quantity
- `main_image` - Product image URL
- `category_name` - Category name (from join)
- `supplier_name` - Supplier business name (from join)
- `supplier_email` - Supplier email (from join)
- `approval_status` - PENDING, APPROVED, REJECTED
- `created_at` - Creation timestamp

## API Endpoints Used

1. **GET** `/api/admin/products/get-pending.php`
   - Returns array of pending products with supplier info

2. **POST** `/api/admin/products/approve.php`
   - Body: `{ product_id: number }`
   - Approves product and sends notification

3. **POST** `/api/admin/products/reject.php`
   - Body: `{ product_id: number, reason?: string }`
   - Rejects product and sends notification
