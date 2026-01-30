# Dynamic Categories Integration

## Overview
The Shop dropdown menu now dynamically loads categories from the database. When an admin adds a new category, it automatically appears in the navigation menu.

## Changes Made

### 1. Backend API (`backend/api/categories/get-all.php`)
- Updated to support both old (`category`) and new (`categories`) table names
- Returns categories with proper slug generation
- Handles fallback if slug is missing

### 2. Frontend Navbar (`frontend/components/Navbar.tsx`)
- Loads categories from database on component mount
- Displays categories in Shop dropdown menu
- Falls back to default categories if API fails
- Categories are stored with name, slug, and path

### 3. Shop Page (`frontend/components/ShopPage.tsx`)
- Loads categories from database
- Displays database categories in Product Type filter
- Combines mock categories with database categories
- Supports filtering by database categories

### 4. App Routing (`frontend/App.tsx`)
- Dynamically generates routes for database categories
- Each category gets its own route: `/shop/{category-slug}`
- Loads categories on app initialization

## How It Works

1. **Admin adds a category** in the Category Management section
2. **Category is saved** to the database with a name and slug
3. **Frontend automatically fetches** categories on page load
4. **Shop dropdown updates** with the new category
5. **Clicking the category** navigates to `/shop/{category-slug}`
6. **Shop page filters** products by the selected category

## Database Requirements

The category table must have these fields:
- `id` - Primary key
- `name` - Category name (e.g., "Electronics")
- `slug` - URL-friendly name (e.g., "electronics")
- `is_active` - Boolean to show/hide category
- `sort_order` - Optional ordering

## API Endpoint

**GET** `http://localhost/styleup/backend/api/categories/get-all.php`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Electronics",
      "slug": "electronics",
      "description": "Electronic items",
      "image": null,
      "is_active": 1,
      "sort_order": 0
    }
  ],
  "message": "Categories retrieved successfully"
}
```

## Testing

1. **Login as Admin**
   - Email: `admin@styleup.com`
   - Password: `admin123`

2. **Add a New Category**
   - Go to Category Management
   - Click "Add Category"
   - Enter name (e.g., "Electronics")
   - Save

3. **Verify in Frontend**
   - Logout from admin
   - Go to customer view
   - Click "Shop" in navbar
   - New category should appear in dropdown

4. **Test Navigation**
   - Click the new category
   - Should navigate to `/shop/electronics`
   - Shop page should filter by that category

## Fallback Behavior

If the API fails or returns no categories, the system falls back to default categories:
- Decorations
- Furniture
- Fashion
- Accessories
- Paintings

## Notes

- Categories are cached in component state
- Page refresh required to see new categories (or implement real-time updates)
- Inactive categories (`is_active = 0`) are not displayed
- Categories are sorted by `sort_order` then alphabetically
