# ❤️ WISHLIST - QUICK REFERENCE

## Where is the Wishlist?

### 1. Heart Button (Add to Wishlist)
**Location**: On EVERY product card
- Shop page
- Home page  
- Category pages (Fashion, Decorations, etc.)
- Search results

**What it looks like**:
- Small heart icon in top-right corner of product image
- Empty heart = Not in wishlist
- Red filled heart = In wishlist

### 2. Wishlist Page (View Saved Items)
**How to access**:
1. Click on your profile picture (top-right)
2. Click "My Wishlist" in the menu
3. See all your saved products

**OR**

Navigate to: `/wishlist` in the URL

## It's NOT "Browse Products"!

❌ **WRONG**: Wishlist is NOT the same as browsing products
✅ **CORRECT**: Wishlist is where you SAVE products you like

Think of it like:
- **Browse Products** = Window shopping (looking at everything)
- **Wishlist** = Your personal favorites list (items you saved)

## How to Use

### Step 1: Find a product you like
Browse any page with products

### Step 2: Click the heart ❤️
Click the heart icon on the product card

### Step 3: View your wishlist
Go to Profile → My Wishlist

### Step 4: Shop later
Come back anytime to see your saved items!

## Database Connection

Your wishlist table structure:
```sql
wishlist
├── id (primary key)
├── user_id (links to users table)
├── product_id (links to products table)
└── created_at (timestamp)
```

**Relationship**: 1 User → Many Wishlist Items (Optional)

## Fix Commands

If wishlist table is missing:

```bash
# Check if table exists
CHECK_WISHLIST_TABLE.bat

# Fix/create table
FIX_WISHLIST_TABLE.bat

# Test it works
TEST_WISHLIST.bat
```

## Visual Example

```
┌─────────────────────────────────┐
│  PRODUCT CARD                   │
│  ┌─────────────────────────┐   │
│  │  [Product Image]      ❤️│ ← Click this heart!
│  │                         │   │
│  │  Elegant Dress          │   │
│  │  $129.99               │   │
│  │  [Add to Cart]         │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘

After clicking heart:
┌─────────────────────────────────┐
│  PRODUCT CARD                   │
│  ┌─────────────────────────┐   │
│  │  [Product Image]      ❤️│ ← Now filled red!
│  │                         │   │
│  │  Elegant Dress          │   │
│  │  $129.99               │   │
│  │  [Add to Cart]         │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘

Then go to Profile → My Wishlist to see:
┌─────────────────────────────────┐
│  MY WISHLIST                    │
│  1 item saved                   │
│                                 │
│  ┌──────────────┐              │
│  │ ❤️ Elegant   │              │
│  │    Dress     │              │
│  │    $129.99   │              │
│  │  [Add Cart]  │              │
│  └──────────────┘              │
└─────────────────────────────────┘
```

---

**TL;DR**: 
- Heart button = Add to wishlist
- Profile → My Wishlist = View saved items
- It's a separate feature from browsing!
