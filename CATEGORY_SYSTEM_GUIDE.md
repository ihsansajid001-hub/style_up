# Category System - Complete Guide

## How It Works

### 1. Admin Creates Categories
**Admin Dashboard → Category Management**

The admin can:
- ✅ Create new categories
- ✅ Edit existing categories
- ✅ Delete categories
- ✅ Activate/Deactivate categories
- ✅ Set category descriptions and images

**Database Table**: `category`
- `category_id` - Unique ID
- `category_name` - Name (e.g., "Fashion", "Accessories")
- `description` - Category description
- `image_url` - Category image
- `is_active` - Active status (1 = active, 0 = inactive)

### 2. Supplier Sees Real Categories
**Supplier Dashboard → Add Product**

When a supplier adds a product:
1. Opens "Add Product" modal
2. Clicks on "Category" dropdown
3. Sees **ONLY active categories** from the database
4. Selects a category
5. Product is saved with that category ID

**API Endpoint**: `GET /api/categories/get-all.php`
- Returns all active categories
- No authentication required (public endpoint)
- Filters: `WHERE is_active = 1`

### 3. Category Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    ADMIN PANEL                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Category Management                              │  │
│  │  - Add Category: "Fashion"                        │  │
│  │  - Add Category: "Accessories"                    │  │
│  │  - Add Category: "Decorations"                    │  │
│  │  - Set Active/Inactive                            │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                         ↓
                    [DATABASE]
                  category table
                         ↓
┌─────────────────────────────────────────────────────────┐
│              API: /api/categories/get-all.php           │
│  Returns: [                                             │
│    { id: 1, name: "Fashion", is_active: true },        │
│    { id: 2, name: "Accessories", is_active: true },    │
│    { id: 3, name: "Decorations", is_active: true }     │
│  ]                                                      │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│                 SUPPLIER DASHBOARD                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Add Product Modal                                │  │
│  │  Category Dropdown:                               │  │
│  │    ▼ Fashion                                      │  │
│  │      Accessories                                  │  │
│  │      Decorations                                  │  │
│  │                                                    │  │
│  │  (Shows REAL categories from database)           │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Current Implementation Status

### ✅ What's Working

1. **Admin Category Management**
   - File: `frontend/components/admin/CategoryManagement.tsx`
   - Endpoint: `/api/admin/categories/get-all.php`
   - Features: Create, Read, Update, Delete categories

2. **Supplier Category Selection**
   - File: `frontend/components/AddProductModal.tsx`
   - Endpoint: `/api/categories/get-all.php`
   - Features: Fetches and displays active categories

3. **Database Integration**
   - Table: `category`
   - Columns: category_id, category_name, description, image_url, is_active

### 🔍 How to Verify It's Working

#### Step 1: Check Categories in Database
```bash
# Open phpMyAdmin
# Navigate to: style_up_db → category table
# You should see categories like:
# - Accessories
# - Decorations
# - Fashion
# - Paintings
```

#### Step 2: Test Admin Category Management
1. Login as admin
2. Go to "Category Management"
3. You should see all categories
4. Try adding a new category: "Test Category"
5. It should appear in the list

#### Step 3: Test Supplier Category Selection
1. Login as supplier
2. Click "Add Product"
3. Click on "Category" dropdown
4. You should see the same categories from Step 2
5. Including the "Test Category" you just added

#### Step 4: Verify API Response
```bash
# Test the categories endpoint
curl http://localhost/styleup-api/api/categories/get-all.php
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Accessories",
      "slug": "accessories",
      "description": "...",
      "image": "...",
      "is_active": true
    },
    {
      "id": 2,
      "name": "Fashion",
      "slug": "fashion",
      "description": "...",
      "image": "...",
      "is_active": true
    }
  ]
}
```

## Testing the Complete Flow

### Test 1: Admin Adds Category
1. **Login as Admin**
   - Email: `admin@styleup.com`
   - Password: `admin123`

2. **Navigate to Category Management**
   - Click "Category Management" in sidebar

3. **Add New Category**
   - Click "Add Category" button
   - Name: "Electronics"
   - Description: "Electronic items and gadgets"
   - Status: Active
   - Click "Save"

4. **Verify**
   - Category should appear in the list
   - Note the category ID

### Test 2: Supplier Sees New Category
1. **Logout from Admin**

2. **Login as Supplier**
   - Email: `supplier@styleup.com`
   - Password: `supplier123`

3. **Open Add Product Modal**
   - Click "Add Product" button

4. **Check Category Dropdown**
   - Click on "Category" dropdown
   - You should see "Electronics" in the list
   - This proves it's loading from the database!

5. **Create Product with New Category**
   - Product Name: "Test Product"
   - Category: Select "Electronics"
   - Price: 100
   - Stock: 10
   - Description: "Test"
   - Click "Add Product"

### Test 3: Admin Deactivates Category
1. **Login as Admin**

2. **Go to Category Management**

3. **Deactivate "Electronics"**
   - Find "Electronics" category
   - Toggle "Active" status to "Inactive"
   - Save changes

4. **Logout and Login as Supplier**

5. **Open Add Product Modal**
   - "Electronics" should NOT appear in dropdown
   - Only active categories are shown

## Code Explanation

### Frontend: AddProductModal.tsx
```typescript
// Fetches categories when modal opens
useEffect(() => {
  const fetchCategories = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
      const response = await fetch(`${API_BASE_URL}/categories/get-all.php`);
      const data = await response.json();
      
      if (data.success && data.data) {
        // Filter only active categories
        setCategories(data.data.filter((cat: Category) => cat.is_active));
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      toast.error('Failed to load categories');
    }
  };

  if (isOpen) {
    fetchCategories();
  }
}, [isOpen]);
```

### Backend: categories/get-all.php
```php
// Get all active categories (public endpoint - no auth required)
$query = "
    SELECT 
        category_id as id,
        category_name as name,
        description,
        image_url as image,
        is_active
    FROM category
    WHERE is_active = 1
    ORDER BY category_name ASC
";

$stmt = $db->query($query);
$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
```

## Troubleshooting

### Issue: Supplier sees hardcoded categories
**Symptoms:**
- Dropdown shows: "Accessories", "Decorations", "Fashion", "Paintings"
- These don't match what admin added

**Solution:**
1. Check browser console for errors
2. Verify API endpoint is working:
   ```bash
   curl http://localhost/styleup-api/api/categories/get-all.php
   ```
3. Clear browser cache (Ctrl + Shift + Delete)
4. Hard refresh (Ctrl + Shift + R)

### Issue: Categories not loading
**Symptoms:**
- Dropdown is empty
- Console shows "Failed to fetch categories"

**Solution:**
1. Check CORS errors (should be fixed now)
2. Verify backend files are in XAMPP:
   ```bash
   ls /c/xampp/htdocs/styleup-api/api/categories/
   ```
3. Test endpoint directly in browser:
   ```
   http://localhost/styleup-api/api/categories/get-all.php
   ```

### Issue: Admin can't add categories
**Symptoms:**
- "Add Category" button doesn't work
- Error: "Unauthorized"

**Solution:**
1. Verify admin is logged in
2. Check admin token in localStorage
3. Test admin categories endpoint:
   ```bash
   curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost/styleup-api/api/admin/categories/get-all.php
   ```

## Database Schema

### category table
```sql
CREATE TABLE category (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category_name (category_name),
    INDEX idx_is_active (is_active)
);
```

### products table (references category)
```sql
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(255) NOT NULL,
    category_id INT NOT NULL,
    -- ... other fields
    FOREIGN KEY (category_id) REFERENCES category(category_id) ON DELETE RESTRICT
);
```

## Summary

✅ **System is already working correctly!**

The supplier sees **real categories from the database** that the admin creates. The flow is:

1. Admin creates category → Saved to database
2. Supplier opens "Add Product" → Fetches categories from API
3. Supplier selects category → Product saved with category_id
4. Admin can activate/deactivate categories → Affects what suppliers see

**No changes needed** - the system is already integrated properly!

## Quick Test Commands

```bash
# Test categories endpoint
curl http://localhost/styleup-api/api/categories/get-all.php

# Test admin categories endpoint (need token)
curl -H "Authorization: Bearer TOKEN" http://localhost/styleup-api/api/admin/categories/get-all.php

# Check database categories
# Open phpMyAdmin → style_up_db → category table
```

## Files Involved

1. **Frontend:**
   - `frontend/components/AddProductModal.tsx` - Supplier product form
   - `frontend/components/admin/CategoryManagement.tsx` - Admin category management

2. **Backend:**
   - `backend/api/categories/get-all.php` - Public categories endpoint
   - `backend/api/admin/categories/get-all.php` - Admin categories endpoint
   - `backend/api/admin/categories/create.php` - Create category
   - `backend/api/admin/categories/update.php` - Update category
   - `backend/api/admin/categories/delete.php` - Delete category

3. **Database:**
   - `category` table - Stores all categories
   - `products` table - References categories via category_id
