# Realistic Sample Data Guide

## 🎯 What This Adds

### Complete E-Commerce Scenario
- **3 Real Suppliers** with active accounts
- **12 Products** across all 5 categories
- **Mixed Approval Status** (approved, pending, rejected)
- **3 Customer Orders** in different stages
- **Realistic Data** ready for testing

## 📦 Data Breakdown

### 1. Suppliers (3)

| Supplier | Email | Products | Status |
|----------|-------|----------|--------|
| TechStore Inc | techstore@styleup.com | 4 | Active |
| Fashion Hub | fashionhub@styleup.com | 4 | Active |
| Art Gallery | artgallery@styleup.com | 4 | Active |

**All passwords:** admin123

### 2. Products (12 Total)

#### ✅ APPROVED Products (8) - Visible on Website

**TechStore Inc:**
1. Wireless Bluetooth Headphones - $89.99 (Electronics)
2. Smart Watch Pro - $199.99 (Electronics)

**Fashion Hub:**
3. Designer Cotton T-Shirt - $34.99 (Fashion)
4. Classic Denim Jeans - $69.99 (Fashion)
5. Leather Handbag - $129.99 (Accessories)

**Art Gallery:**
6. Abstract Canvas Art - $299.99 (Paintings)
7. Landscape Oil Painting - $449.99 (Paintings)
8. Modern Wall Clock - $39.99 (Home & Decor)

#### ⏳ PENDING Products (2) - Waiting for Admin

**TechStore Inc:**
9. Leather Phone Case - $29.99 (Accessories)

**Fashion Hub:**
10. Summer Dress Collection - $59.99 (Fashion)

#### ❌ REJECTED Products (2) - Not Approved

**TechStore Inc:**
11. Cheap USB Cable - $2.99
   - **Reason:** "Product quality does not meet our standards"

**Art Gallery:**
12. Plastic Flower Vase - $5.99
   - **Reason:** "Product images required"

### 3. Orders (3)

| Order | Customer | Supplier | Status | Total |
|-------|----------|----------|--------|-------|
| #001 | Alice | TechStore | PENDING | $102.19 |
| #002 | Bob | Fashion Hub | PROCESSING | $226.38 |
| #003 | Carol | Art Gallery | SHIPPED | $333.99 |

### 4. Categories (5)

1. Fashion
2. Electronics
3. Home & Decor
4. Paintings
5. Accessories

## 🚀 How to Load

### Option 1: Batch File (Easiest)
```
Double-click: LOAD_REALISTIC_DATA.bat
Press Enter when asked for password
```

### Option 2: phpMyAdmin
```
1. Open: http://localhost/phpmyadmin
2. Select: styleup_db
3. Click: SQL tab
4. Copy/Paste: backend/database/realistic-sample-data.sql
5. Click: Go
```

### Option 3: Command Line
```
mysql -u root -p styleup_db < backend/database/realistic-sample-data.sql
```

## 🧪 Testing Scenarios

### Scenario 1: Admin Workflow

1. **Login as Admin**
   - Email: admin1@styleup.com
   - Password: admin123

2. **Go to Pending Approvals**
   - See 2 pending products
   - Leather Phone Case (TechStore)
   - Summer Dress Collection (Fashion Hub)

3. **Approve Products**
   - Click "Approve" on both
   - Products now visible on website

4. **View Orders**
   - See 3 orders from different suppliers
   - Monitor order status

### Scenario 2: Supplier Workflow

1. **Login as Supplier**
   - Email: techstore@styleup.com
   - Password: admin123

2. **View Your Products**
   - See 4 products you added
   - 2 approved, 1 pending, 1 rejected

3. **Manage Orders**
   - See order from Alice (PENDING)
   - Click "Accept & Process"
   - Update to SHIPPED

4. **Add New Product**
   - Test adding another product
   - Goes to PENDING status

### Scenario 3: Customer Workflow

1. **Browse Website**
   - See 8 approved products
   - Products from all 3 suppliers

2. **View Product Details**
   - Click on "Wireless Bluetooth Headphones"
   - See supplier name: "TechStore Inc"
   - See price, description, ratings

3. **Add to Cart**
   - Select quantity
   - Add to cart

4. **Checkout**
   - Login as: alice@customer.com / admin123
   - Enter shipping address
   - Place order

5. **Track Order**
   - Go to Order History
   - See order status
   - Wait for supplier to ship

## 📊 Product Distribution

```
Electronics (2):
  ✅ Wireless Bluetooth Headphones
  ✅ Smart Watch Pro

Fashion (2):
  ✅ Designer Cotton T-Shirt
  ✅ Classic Denim Jeans

Accessories (2):
  ✅ Leather Handbag
  ⏳ Leather Phone Case

Paintings (2):
  ✅ Abstract Canvas Art
  ✅ Landscape Oil Painting

Home & Decor (1):
  ✅ Modern Wall Clock

Rejected (2):
  ❌ Cheap USB Cable
  ❌ Plastic Flower Vase

Pending (2):
  ⏳ Leather Phone Case
  ⏳ Summer Dress Collection
```

## 🔍 Verification

### Check in Database

```sql
-- Count products by status
SELECT approval_status, COUNT(*) 
FROM products 
GROUP BY approval_status;

-- See all suppliers
SELECT business_name, email 
FROM suppliers s
JOIN users u ON s.user_id = u.id;

-- See all orders
SELECT order_number, status, total 
FROM orders;
```

### Check on Website

1. **Homepage:** Should show 8 products
2. **Shop → Electronics:** Should show 2 products
3. **Shop → Fashion:** Should show 2 products
4. **Shop → Paintings:** Should show 2 products
5. **Shop → Accessories:** Should show 1 product
6. **Shop → Home & Decor:** Should show 1 product

## 🎨 Product Images

All products have real images from Unsplash:
- High quality
- Relevant to product
- Professional looking

## 💡 Key Features Demonstrated

✅ **Multi-Supplier System**
- Each supplier has their own products
- Products show supplier name

✅ **Approval Workflow**
- Products need admin approval
- Rejected products have reasons
- Pending products wait for review

✅ **Order Management**
- Orders go to specific suppliers
- Suppliers can manage their orders
- Customers can track orders

✅ **Complete Categories**
- All 5 categories have products
- Products properly categorized
- Easy to browse and filter

✅ **Realistic Pricing**
- Range from $29.99 to $449.99
- Compare prices shown
- Discounts visible

✅ **Stock Management**
- Each product has quantity
- Low stock alerts
- Out of stock handling

## 🔐 All Login Credentials

### Admin
- admin1@styleup.com / admin123

### Suppliers
- techstore@styleup.com / admin123
- fashionhub@styleup.com / admin123
- artgallery@styleup.com / admin123

### Customers
- alice@customer.com / admin123
- bob@customer.com / admin123
- carol@customer.com / admin123

## 📝 Next Steps

1. ✅ Load the data (run batch file)
2. ✅ Login as admin
3. ✅ Approve pending products
4. ✅ Login as supplier
5. ✅ Manage orders
6. ✅ Browse as customer
7. ✅ Place test order
8. ✅ Complete full workflow

## 🎯 Success Criteria

After loading data, you should be able to:

✅ Login as admin and see dashboard
✅ See 2 pending products to approve
✅ See 2 rejected products with reasons
✅ See 3 orders in different statuses
✅ Login as any supplier
✅ See supplier's own products
✅ Manage supplier's orders
✅ Browse website as customer
✅ See 8 approved products
✅ See supplier names on products
✅ Add products to cart
✅ Place orders
✅ Track order status

---

**Ready to test the complete e-commerce workflow!** 🚀
