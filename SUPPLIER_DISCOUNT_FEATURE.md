# Supplier Product Discount Feature

## Overview
Suppliers can now add discounts to their products when creating or editing them. The system automatically calculates the discounted price and displays both the original and sale prices to customers.

## Features Added

### 1. Dynamic Category Loading
- Categories dropdown now loads **only active categories** added by admin
- Real-time fetch from backend API
- Shows helpful message if no categories are available
- Auto-selects first category by default

### 2. Discount Management
- **Checkbox**: "This product has a discount"
- **Discount Percentage Field**: Enter discount (0-100%)
- **Live Price Preview**: Shows final price after discount
- **Automatic Calculation**: System calculates discounted price automatically

### 3. Database Changes
- Added `discount_percentage` column to products table
- Stores original price in `compare_price` field
- Actual `price` field contains the discounted price

## How It Works

### For Suppliers

1. **Add/Edit Product**
   - Fill in product details (name, image, description, etc.)
   - Select category from active categories only
   - Enter the **original price** (before discount)

2. **Add Discount (Optional)**
   - Check "This product has a discount"
   - Enter discount percentage (e.g., 20 for 20% off)
   - See live preview of final price
   - Example: $100 with 20% discount = $80 final price

3. **Save Product**
   - System stores:
     - `price`: $80 (discounted price)
     - `compare_price`: $100 (original price)
     - `discount_percentage`: 20

### For Customers
- See original price crossed out: ~~$100~~
- See sale price highlighted: **$80**
- See discount badge: "20% OFF"

## Setup Instructions

### Step 1: Add Discount Column to Database
Run the batch file to add the discount column:
```bash
ADD_DISCOUNT_COLUMN.bat
```

Or manually run the SQL:
```sql
ALTER TABLE products 
ADD COLUMN discount_percentage DECIMAL(5,2) DEFAULT NULL 
AFTER compare_price;
```

### Step 2: Restart Development Server
If your frontend is running, restart it to pick up the changes:
```bash
cd frontend
npm run dev
```

## API Changes

### Create Product Endpoint
**POST** `/api/supplier/products/create.php`

New fields:
```json
{
  "name": "Product Name",
  "category_id": 1,
  "price": 100.00,
  "quantity": 50,
  "discountPercentage": 20,
  "hasDiscount": true
}
```

Response includes calculated prices:
```json
{
  "price": 80.00,
  "compare_price": 100.00,
  "discount_percentage": 20
}
```

### Update Product Endpoint
**PUT** `/api/supplier/products/update.php`

Same discount fields as create endpoint.

## Form Fields

### Required Fields
- Product Name *
- Category * (from active categories)
- Price ($) *
- Stock Quantity *

### Optional Fields
- Product Image
- Description
- Status (Active/Inactive/Out of Stock)
- Available Colors (multi-select)
- Available Sizes (multi-select)
- **Discount** (checkbox + percentage)

## Validation Rules

1. **Discount Percentage**
   - Must be between 0 and 100
   - Can have up to 2 decimal places (e.g., 15.50)
   - Required if "has discount" is checked

2. **Category**
   - Must select from active categories only
   - If no categories available, supplier cannot add products

3. **Price**
   - Must be greater than 0
   - Supports up to 2 decimal places

## Example Scenarios

### Scenario 1: Product with 25% Discount
```
Original Price: $200
Discount: 25%
Final Price: $150
Savings: $50
```

### Scenario 2: Product without Discount
```
Price: $50
Discount: None
Final Price: $50
```

### Scenario 3: Seasonal Sale
```
Original Price: $80
Discount: 30%
Final Price: $56
Savings: $24
```

## Testing

1. **Login as Supplier**
   - Email: supplier@styleup.com
   - Password: supplier123

2. **Add New Product**
   - Click "Add Product" button
   - Fill in all required fields
   - Check "This product has a discount"
   - Enter discount percentage
   - Verify live price preview
   - Save product

3. **Verify in Database**
   ```sql
   SELECT name, price, compare_price, discount_percentage 
   FROM products 
   WHERE discount_percentage IS NOT NULL;
   ```

4. **Check Admin Approval**
   - Login as admin
   - Go to "Pending Approval" section
   - Verify product shows correct prices
   - Approve product

5. **View as Customer**
   - Browse shop
   - Verify discount badge shows
   - Verify original price is crossed out
   - Verify sale price is highlighted

## Troubleshooting

### Categories Not Loading
- Check if admin has added active categories
- Verify API endpoint: `http://localhost/styleup-api/api/categories/get-all.php`
- Check browser console for errors

### Discount Not Calculating
- Ensure discount percentage is between 0-100
- Check that "has discount" checkbox is checked
- Verify price field has a valid number

### Database Column Missing
- Run `ADD_DISCOUNT_COLUMN.bat`
- Or manually add the column using SQL

## Future Enhancements

- Scheduled discounts (start/end dates)
- Bulk discount application
- Discount codes/coupons
- Tiered discounts (buy more, save more)
- Flash sales with countdown timers
