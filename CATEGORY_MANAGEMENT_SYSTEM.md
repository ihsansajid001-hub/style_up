# Category Management System

## Overview
Complete admin category management system where categories automatically appear in the client-side navigation bar.

## Features

### 1. **Admin Category Management**
- Add new categories
- Edit existing categories
- Delete categories (with validation)
- Set category visibility (active/inactive)
- Set sort order for navigation
- Add category descriptions
- Create parent-child category relationships

### 2. **Dynamic Navigation**
- Categories automatically appear in navbar
- Real-time updates from database
- Fallback to default categories if API fails
- Responsive design for mobile and desktop

### 3. **Category Properties**
- **Name**: Display name in navigation
- **Slug**: URL-friendly identifier (auto-generated)
- **Description**: Optional category description
- **Parent Category**: Create subcategories
- **Image**: Optional category image
- **Active Status**: Show/hide in navigation
- **Sort Order**: Control display order
- **Product Count**: Shows number of products in category

## Backend APIs Created

### 1. GET `/api/admin/categories/get-all.php`
Get all categories with product counts

**Headers:**
```
Authorization: Bearer {admin_token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Fashion",
      "slug": "fashion",
      "description": "Clothing and fashion accessories",
      "parent_id": null,
      "parent_name": null,
      "image": null,
      "is_active": true,
      "sort_order": 1,
      "product_count": 25,
      "created_at": "2024-01-01 10:00:00",
      "updated_at": "2024-01-01 10:00:00"
    }
  ]
}
```

### 2. POST `/api/admin/categories/create.php`
Create a new category

**Headers:**
```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices and accessories",
  "parent_id": null,
  "image": "https://example.com/image.jpg",
  "is_active": true,
  "sort_order": 5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 10,
    "name": "Electronics",
    "slug": "electronics"
  },
  "message": "Category created successfully"
}
```

### 3. PUT `/api/admin/categories/update.php`
Update an existing category

**Headers:**
```
Authorization: Bearer {admin_token}
Content-Type: application/json
```

**Body:**
```json
{
  "id": 10,
  "name": "Electronics & Gadgets",
  "description": "Updated description",
  "is_active": true,
  "sort_order": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Category updated successfully"
}
```

### 4. DELETE `/api/admin/categories/delete.php?id={category_id}`
Delete a category

**Headers:**
```
Authorization: Bearer {admin_token}
```

**Validation:**
- Cannot delete if category has products
- Cannot delete if category has subcategories

**Response:**
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

### 5. GET `/api/categories/get-all.php` (Public)
Get active categories for frontend

**No authentication required**

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Fashion",
      "slug": "fashion",
      "is_active": true
    }
  ]
}
```

## Frontend Implementation

### 1. Admin Component: `CategoryManagement.tsx`
Located at: `frontend/components/admin/CategoryManagement.tsx`

**Features:**
- Grid view of all categories
- Search functionality
- Add/Edit modal
- Delete with confirmation
- Real-time product count
- Active/Inactive indicators
- Parent category selection

**Usage in Admin Dashboard:**
```typescript
import { CategoryManagement } from './admin/CategoryManagement';

// In AdminDashboard
{activeView === 'categories' && (
  <CategoryManagement />
)}
```

### 2. Updated Navbar Component
Located at: `frontend/components/Navbar.tsx`

**Changes:**
- Dynamically loads categories from database on mount
- Converts database categories to navigation format
- Falls back to default categories if API fails
- Auto-refreshes when categories change

**Category Format:**
```typescript
{
  name: "Fashion",      // Display name
  path: "shop-fashion"  // Navigation path (shop-{slug})
}
```

## How It Works

### Admin Adds Category

```
1. Admin clicks "Add Category" button
   ↓
2. Modal opens with form
   ↓
3. Admin enters:
   - Category Name (required)
   - Description (optional)
   - Parent Category (optional)
   - Image URL (optional)
   - Active status (checkbox)
   - Sort Order (number)
   ↓
4. Form submits to API
   ↓
5. Slug auto-generated from name
   ↓
6. Category saved to database
   ↓
7. Success notification shown
   ↓
8. Category list refreshes
```

### Category Appears in Navbar

```
1. User visits website
   ↓
2. Navbar component mounts
   ↓
3. useEffect calls loadCategories()
   ↓
4. API fetches active categories
   ↓
5. Categories converted to nav format
   ↓
6. Shop dropdown populated
   ↓
7. User sees categories in navigation
```

### Category Navigation Flow

```
User clicks "Fashion" in navbar
   ↓
Navigation path: "shop-fashion"
   ↓
App routes to shop page
   ↓
Shop page filters products by category
   ↓
Products displayed
```

## Database Schema

### Categories Table
```sql
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_id INT NULL,
    image VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_slug (slug),
    INDEX idx_parent_id (parent_id),
    INDEX idx_is_active (is_active)
);
```

## Testing the System

### 1. Test Category Creation
```bash
# Login as admin first
curl -X POST http://localhost/styleup/backend/api/admin/categories/create.php \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Electronics",
    "description": "Electronic devices and gadgets",
    "is_active": true,
    "sort_order": 5
  }'
```

### 2. Test Category Update
```bash
curl -X PUT http://localhost/styleup/backend/api/admin/categories/update.php \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "name": "Fashion & Apparel",
    "is_active": true
  }'
```

### 3. Test Category Deletion
```bash
curl -X DELETE "http://localhost/styleup/backend/api/admin/categories/delete.php?id=1" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 4. Test Public Category List
```bash
curl http://localhost/styleup/backend/api/categories/get-all.php
```

## Admin Dashboard Usage

### Accessing Category Management

1. Login to admin dashboard
2. Click "Categories" in sidebar
3. View all categories in grid layout

### Adding a Category

1. Click "Add Category" button
2. Fill in the form:
   - **Category Name**: Required (e.g., "Electronics")
   - **Description**: Optional description
   - **Parent Category**: Select if this is a subcategory
   - **Sort Order**: Number for ordering (lower = first)
   - **Image URL**: Optional category image
   - **Active**: Check to show in navigation
3. Click "Create Category"
4. Category appears in list and navbar

### Editing a Category

1. Click edit icon on category card
2. Modify fields as needed
3. Click "Update Category"
4. Changes reflect immediately

### Deleting a Category

1. Click delete icon on category card
2. Confirm deletion
3. System validates:
   - No products in category
   - No subcategories
4. Category removed if validation passes

## Frontend Integration

### Using Categories in Shop Pages

```typescript
// In ShopPage.tsx
const [categories, setCategories] = useState([]);

useEffect(() => {
  loadCategories();
}, []);

const loadCategories = async () => {
  const response = await fetch('http://localhost/styleup/backend/api/categories/get-all.php');
  const data = await response.json();
  if (data.success) {
    setCategories(data.data);
  }
};

// Filter products by category
const filteredProducts = products.filter(p => 
  p.category_id === selectedCategoryId
);
```

### Category-Based Routing

```typescript
// In App.tsx
const handleNavigation = (page: string) => {
  if (page.startsWith('shop-')) {
    const categorySlug = page.replace('shop-', '');
    // Load products for this category
    loadProductsByCategory(categorySlug);
  }
};
```

## Validation Rules

### Category Creation
- ✅ Name is required
- ✅ Name must be unique
- ✅ Slug auto-generated from name
- ✅ Slug must be unique
- ✅ Parent category must exist (if specified)

### Category Update
- ✅ Category ID must exist
- ✅ Name must be unique (if changed)
- ✅ Cannot set self as parent

### Category Deletion
- ❌ Cannot delete if has products
- ❌ Cannot delete if has subcategories
- ✅ Can delete empty categories

## Error Handling

### Common Errors

**401 Unauthorized**
```json
{
  "success": false,
  "message": "Unauthorized"
}
```
Solution: Verify admin token is valid

**400 Bad Request - Duplicate Category**
```json
{
  "success": false,
  "message": "Category already exists"
}
```
Solution: Use a different category name

**400 Bad Request - Has Products**
```json
{
  "success": false,
  "message": "Cannot delete category with existing products"
}
```
Solution: Reassign or delete products first

## Best Practices

### Category Naming
- Use clear, descriptive names
- Keep names concise (1-2 words)
- Use title case (e.g., "Fashion", not "fashion")
- Avoid special characters

### Category Organization
- Use parent categories for main sections
- Create subcategories for specific types
- Example:
  - Fashion (parent)
    - Men's Fashion (child)
    - Women's Fashion (child)
    - Accessories (child)

### Sort Order
- Use increments of 10 (10, 20, 30...)
- Allows easy insertion between categories
- Lower numbers appear first

### Active Status
- Set inactive to hide temporarily
- Useful for seasonal categories
- Products remain associated

## Security Features

1. **Admin Authentication Required**
   - All category management APIs require admin token
   - Role-based access control

2. **Input Validation**
   - Required fields checked
   - Duplicate names prevented
   - SQL injection protection

3. **Referential Integrity**
   - Cannot delete categories with products
   - Cannot delete categories with subcategories
   - Foreign key constraints enforced

## Summary

✅ **Admin can add categories** - Full CRUD operations
✅ **Categories appear in navbar** - Automatic synchronization
✅ **Real-time updates** - Changes reflect immediately
✅ **Validation** - Prevents data integrity issues
✅ **Flexible organization** - Parent-child relationships
✅ **Sort control** - Custom ordering
✅ **Visibility control** - Active/inactive toggle

The category management system is fully functional and integrated with the navigation!
