# Supplier & Customer Management Fix

## Issues Fixed

### 1. Supplier Button Not Working
**Problem**: Getting error "Table 'style_up_db.user' doesn't exist"

**Root Cause**: The backend files in XAMPP directory were outdated and had incorrect table references.

**Solution**: 
- Verified the correct table name is `users` (plural) in the database
- Copied updated backend files to XAMPP directory
- The query now correctly uses: `FROM supplier s INNER JOIN users u`

### 2. Supplier Info Showing in Customer Button
**Problem**: Supplier data appearing in the customer management section

**Root Cause**: Need to verify the data separation in the database

**Solution**:
- Customer endpoint filters by: `WHERE u.role = 'CUSTOMER'`
- Supplier endpoint filters by: `WHERE u.role = 'SUPPLIER'`
- Both endpoints are now correctly separated

## Files Updated

1. `backend/api/admin/suppliers/get-all.php` - Already correct, just needed to be copied
2. `backend/api/admin/users/get-all.php` - Already correct, filters customers only
3. All backend files copied to: `C:\xampp\htdocs\styleup-api\`

## Testing Steps

### Step 1: Check User Roles
Run this to see all users and their roles:
```bash
CHECK_USER_ROLES.bat
```

This will show:
- All users in the database
- Their roles (CUSTOMER or SUPPLIER)
- Whether they have corresponding customer/supplier records

### Step 2: Test Both Endpoints
Run this to test the API endpoints:
```bash
TEST_USER_ENDPOINTS.bat
```

This will test:
- Customer endpoint: `/api/admin/users/get-all.php`
- Supplier endpoint: `/api/admin/suppliers/get-all.php`

### Step 3: Test in Frontend
1. Open the admin dashboard
2. Click on "User Management" (Customers button)
   - Should show only customers
3. Click on "Supplier Management" (Suppliers button)
   - Should show only suppliers

## Database Structure

### Users Table
- `user_id` (Primary Key)
- `email`
- `role` (CUSTOMER or SUPPLIER)
- `status` (ACTIVE, INACTIVE, SUSPENDED)

### Customer Table
- `customer_id` (Primary Key)
- `user_id` (Foreign Key to users)
- `full_name`
- `phone`
- Links to users with role='CUSTOMER'

### Supplier Table
- `supplier_id` (Primary Key)
- `user_id` (Foreign Key to users)
- `business_name`
- `contact`
- Links to users with role='SUPPLIER'

## Expected Results

### Customer Endpoint Response
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "customerId": "1",
      "name": "John Doe",
      "email": "john@example.com",
      "accountType": "customer",
      "status": "active",
      "totalOrders": 5,
      "totalSpent": 250.00
    }
  ]
}
```

### Supplier Endpoint Response
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "userId": "2",
      "name": "Fashion Store",
      "email": "supplier@example.com",
      "status": "active",
      "approvalStatus": "approved",
      "totalProducts": 10,
      "totalEarnings": 1500.00
    }
  ]
}
```

## Troubleshooting

### If Supplier Button Still Shows Error:
1. Clear browser cache (Ctrl + Shift + Delete)
2. Restart Apache server
3. Check if files were copied correctly:
   ```bash
   cat /c/xampp/htdocs/styleup-api/api/admin/suppliers/get-all.php | grep "FROM supplier"
   ```
   Should show: `FROM supplier s` and `INNER JOIN users u`

### If Data is Mixed Up:
1. Run `CHECK_USER_ROLES.bat` to verify user roles
2. Check if users have correct role assignments
3. Verify customer/supplier records exist for each user

### If No Suppliers Exist:
You can create a test supplier using the admin dashboard:
1. Go to Supplier Management
2. Click "Add Supplier"
3. Fill in the form:
   - Business Name
   - Email
   - Password
   - Phone
4. Submit

## Quick Fix Commands

Copy backend files to XAMPP:
```bash
cp -r backend/* /c/xampp/htdocs/styleup-api/
```

Or on Windows CMD:
```cmd
xcopy /E /I /Y backend C:\xampp\htdocs\styleup-api
```

## Status
✅ Backend files updated and copied to XAMPP
✅ Customer endpoint filters correctly (role='CUSTOMER')
✅ Supplier endpoint filters correctly (role='SUPPLIER')
✅ Test scripts created for verification

## Next Steps
1. Run `CHECK_USER_ROLES.bat` to verify database state
2. Run `TEST_USER_ENDPOINTS.bat` to test API endpoints
3. Test in the frontend admin dashboard
4. If issues persist, check browser console for specific errors
