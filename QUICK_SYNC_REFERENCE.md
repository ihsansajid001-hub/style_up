# Quick Product Sync Reference

## How Products Sync

### 📊 Data Source
**Single Database Table**: `products`
- All dashboards read from the same table
- No data duplication
- Real-time consistency

### 🔄 Sync Mechanism
**Event-Driven Architecture**:
1. Action happens (create/update/delete)
2. API service emits event
3. All listening dashboards refresh
4. Users see updated data

### ⏱️ Sync Speed
- **Supplier → Admin**: Instant (event-based)
- **Admin → Supplier**: Instant (event-based)
- **Admin → Public**: Instant (event-based)
- **Auto-refresh**: Every 10 seconds (admin only)

## Dashboard Views

### 👤 Supplier Dashboard
**Shows**: Only THEIR products
**Statuses**: PENDING, APPROVED, REJECTED
**Actions**: Create, Update (own products only)

### 👨‍💼 Admin Dashboard
**Shows**: ALL products from ALL suppliers
**Statuses**: All statuses visible
**Actions**: View, Edit, Delete, Approve, Reject

### 🛍️ Public Store
**Shows**: Only ACTIVE + APPROVED products
**Statuses**: Only APPROVED
**Actions**: View, Purchase

## Common Scenarios

### Scenario 1: Supplier Creates Product
1. Supplier adds product → Status: PENDING
2. Admin sees it immediately in "Pending Approval"
3. Public store doesn't see it (not approved yet)

### Scenario 2: Admin Approves Product
1. Admin clicks "Approve" → Status: APPROVED
2. Supplier sees status change + notification
3. Public store shows product immediately

### Scenario 3: Admin Edits Product
1. Admin changes price/stock
2. Supplier sees changes immediately
3. Public store updates immediately

### Scenario 4: Admin Deletes Product
1. Admin deletes with reason
2. Supplier receives notification
3. Product removed from all views
4. Moved to trash (recoverable)

## Verification Checklist

✅ Supplier creates product → Admin sees it
✅ Admin approves product → Supplier notified
✅ Approved product → Public store shows it
✅ Admin edits product → All views update
✅ Admin deletes product → All views remove it
✅ Stock changes → All views sync
✅ Price changes → All views sync

## Quick Test

```bash
# Run the automated test
TEST_PRODUCT_SYNC.bat

# Or test manually:
1. Login as supplier → Add product
2. Login as admin → See product in pending
3. Approve product
4. Check public store → Product appears
```

## Troubleshooting

### Not Syncing?
1. Check browser console for sync messages
2. Verify database connection
3. Clear browser cache
4. Check product status (ACTIVE + APPROVED for public)

### Still Issues?
- Run: `php backend/test-connection.php`
- Check: Network tab in DevTools
- Verify: Product approval status in database

## Key Files

- `frontend/lib/product-sync-service.ts` - Sync engine
- `frontend/lib/admin-api-service.ts` - Admin operations
- `frontend/lib/supplier-api-service.ts` - Supplier operations
- `frontend/lib/products-context.tsx` - Public products

## Support

See `PRODUCT_SYNC_COMPLETE.md` for detailed documentation.
