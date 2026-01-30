# Test Dynamic Categories Feature

## Prerequisites
1. XAMPP is running (Apache + MySQL)
2. Database is set up with categories table
3. Frontend is running (`npm run dev` in frontend folder)

## Test Steps

### Step 1: Verify Database Has Categories
1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. Select `styleup_db` database
3. Check `category` or `categories` table
4. Verify there are active categories (`is_active = 1`)

### Step 2: Test Backend API
1. Open browser
2. Navigate to: `http://localhost/styleup/backend/api/categories/get-all.php`
3. You should see JSON response like:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Fashion",
      "slug": "fashion",
      "description": "Fashion items",
      "image": null,
      "is_active": 1,
      "sort_order": 0
    }
  ],
  "message": "Categories retrieved successfully"
}
```

### Step 3: Test Frontend Navigation
1. Open frontend: `http://localhost:5173`
2. Look at the navbar
3. Hover over "Shop" menu
4. You should see categories from the database

### Step 4: Add New Category as Admin
1. Login as admin:
   - Email: `admin@styleup.com`
   - Password: `admin123`
2. Go to "Category Management"
3. Click "Add Category"
4. Fill in:
   - Name: `Electronics`
   - Description: `Electronic devices and gadgets`
5. Click "Save"

### Step 5: Verify New Category Appears
1. Logout from admin
2. Refresh the page (F5)
3. Hover over "Shop" menu
4. "Electronics" should now appear in the dropdown

### Step 6: Test Category Navigation
1. Click on "Electronics" in Shop dropdown
2. Should navigate to `/shop/electronics`
3. Shop page should load with Electronics filter active

## Expected Results

✅ Categories load from database
✅ Shop dropdown shows database categories
✅ New categories added by admin appear in menu
✅ Clicking category navigates to correct page
✅ Shop page filters by selected category
✅ Mobile menu also shows categories

## Troubleshooting

### Categories Not Showing
- Check if XAMPP is running
- Verify database connection in `.env`
- Check browser console for errors
- Verify API endpoint returns data

### New Category Not Appearing
- Refresh the page (categories load on mount)
- Check if category is active (`is_active = 1`)
- Verify category has a slug field
- Check browser console for API errors

### Navigation Not Working
- Check if route is registered in App.tsx
- Verify slug matches URL
- Check browser console for routing errors

## API Endpoints Used

1. **Get All Categories**
   - URL: `http://localhost/styleup/backend/api/categories/get-all.php`
   - Method: GET
   - Returns: List of active categories

2. **Create Category** (Admin)
   - URL: `http://localhost/styleup/backend/api/admin/categories/create.php`
   - Method: POST
   - Requires: Admin authentication

3. **Update Category** (Admin)
   - URL: `http://localhost/styleup/backend/api/admin/categories/update.php`
   - Method: POST
   - Requires: Admin authentication

4. **Delete Category** (Admin)
   - URL: `http://localhost/styleup/backend/api/admin/categories/delete.php`
   - Method: POST
   - Requires: Admin authentication
