# Category Management Flow

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         ADMIN PANEL                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Category Management                                    │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │  Add Category                                     │  │    │
│  │  │  - Name: "Electronics"                            │  │    │
│  │  │  - Description: "Electronic devices"              │  │    │
│  │  │  - Slug: "electronics" (auto-generated)           │  │    │
│  │  │  - Active: ✓                                      │  │    │
│  │  │  [Save]                                           │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ POST /api/admin/categories/create.php
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE                                 │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  categories table                                       │    │
│  │  ┌──────┬──────────────┬──────────────┬──────────┐    │    │
│  │  │  id  │     name     │     slug     │ is_active│    │    │
│  │  ├──────┼──────────────┼──────────────┼──────────┤    │    │
│  │  │  1   │  Fashion     │  fashion     │    1     │    │    │
│  │  │  2   │  Decorations │  decorations │    1     │    │    │
│  │  │  3   │  Furniture   │  furniture   │    1     │    │    │
│  │  │  4   │  Electronics │  electronics │    1     │◄───┼────┐
│  │  └──────┴──────────────┴──────────────┴──────────┘    │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ GET /api/categories/get-all.php
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (Customer View)                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Navbar Component                                       │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │  [Home] [New Arrival] [Shop ▼] [About] [Contact]│  │    │
│  │  │                         │                         │  │    │
│  │  │                         ▼                         │  │    │
│  │  │                  ┌──────────────┐                │  │    │
│  │  │                  │ Decorations  │                │  │    │
│  │  │                  │ Furniture    │                │  │    │
│  │  │                  │ Fashion      │                │  │    │
│  │  │                  │ Accessories  │                │  │    │
│  │  │                  │ Paintings    │                │  │    │
│  │  │                  │ Electronics  │◄───────────────┼──┼────┘
│  │  │                  └──────────────┘                │  │
│  │  └──────────────────────────────────────────────────┘  │
│  └────────────────────────────────────────────────────────┘
│                              │
│                              │ Click "Electronics"
│                              ▼
│  ┌────────────────────────────────────────────────────────┐
│  │  Shop Page (/shop/electronics)                         │
│  │  ┌──────────────────────────────────────────────────┐  │
│  │  │  Filters                                          │  │
│  │  │  ┌────────────────────────────────────────────┐  │  │
│  │  │  │ Product Type: [Electronics] ✓              │  │  │
│  │  │  │ Price Range: [All Prices]                  │  │  │
│  │  │  └────────────────────────────────────────────┘  │  │
│  │  │                                                   │  │
│  │  │  Products Grid                                    │  │
│  │  │  ┌──────┐ ┌──────┐ ┌──────┐                     │  │
│  │  │  │ TV   │ │Phone │ │Laptop│                     │  │
│  │  │  │$599  │ │$899  │ │$1299 │                     │  │
│  │  │  └──────┘ └──────┘ └──────┘                     │  │
│  │  └──────────────────────────────────────────────────┘  │
│  └────────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Admin Creates Category
```
Admin Panel → POST /api/admin/categories/create.php → Database
```

### 2. Frontend Loads Categories
```
Navbar Component → GET /api/categories/get-all.php → Database → JSON Response
```

### 3. User Navigates to Category
```
Click Category → Navigate to /shop/{slug} → Shop Page Filters Products
```

## Component Hierarchy

```
App.tsx
├── Navbar.tsx
│   ├── useEffect() → loadCategories()
│   ├── Shop Dropdown
│   │   └── Dynamic Categories from DB
│   └── Mobile Menu
│       └── Dynamic Categories from DB
│
└── ShopPage.tsx
    ├── useEffect() → loadCategories()
    ├── Product Type Filter
    │   ├── Mock Categories (Fashion, Decorations, etc.)
    │   └── Database Categories (Dynamic)
    └── Products Grid
        └── Filtered by selectedType
```

## API Response Format

### GET /api/categories/get-all.php
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Electronics",
      "slug": "electronics",
      "description": "Electronic devices and gadgets",
      "image": null,
      "is_active": 1,
      "sort_order": 0
    }
  ],
  "message": "Categories retrieved successfully"
}
```

## State Management

### Navbar Component
```typescript
const [shopCategories, setShopCategories] = useState<Array<{
  name: string;
  slug: string;
  path: string;
}>>([]);
```

### ShopPage Component
```typescript
const [dbCategories, setDbCategories] = useState<Array<{
  id: number;
  name: string;
  slug: string;
}>>([]);
```

### App Component
```typescript
const [categories, setCategories] = useState<Array<{
  slug: string;
}>>([]);
```

## Routing

### Static Routes (Hardcoded)
- `/shop/decorations`
- `/shop/furniture`
- `/shop/fashion`
- `/shop/accessories`
- `/shop/paintings`

### Dynamic Routes (From Database)
- `/shop/{category.slug}` (e.g., `/shop/electronics`)

## Features

✅ **Dynamic Category Loading**
- Categories load from database on component mount
- Automatic slug generation if missing
- Fallback to default categories on error

✅ **Real-time Updates**
- Admin adds category → Saved to database
- Customer refreshes page → New category appears

✅ **Responsive Design**
- Desktop: Dropdown menu
- Mobile: Expandable menu

✅ **Error Handling**
- API failure → Fallback to default categories
- Missing slug → Auto-generate from name
- Inactive categories → Hidden from menu

✅ **SEO Friendly**
- Clean URLs: `/shop/electronics`
- Slug-based routing
- Proper navigation structure
