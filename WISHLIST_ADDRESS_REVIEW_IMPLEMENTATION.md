# Implementation Documentation
## Wishlist, User Address, and Product Review Features

---

## 1. WISHLIST IMPLEMENTATION

### 1.1 Database Structure

**Table: wishlist**

```sql
CREATE TABLE wishlist (
    wishlist_id INT(11) NOT NULL AUTO_INCREMENT,
    customer_id INT(11) NOT NULL,
    product_id INT(11) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (wishlist_id),
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY unique_wishlist (customer_id, product_id),
    INDEX idx_customer_id (customer_id),
    INDEX idx_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 1.2 Purpose and Functionality

The wishlist feature allows customers to save products they are interested in for future reference. When a customer clicks the heart button on a product card, the product is added to their personal wishlist. This data is stored in the database and persists across sessions, allowing customers to access their saved items anytime from their profile section.

### 1.3 Key Features

- **Heart Button Interface:** Customers can add products to wishlist by clicking a heart icon
- **Persistent Storage:** Wishlist items are saved in the database, not browser storage
- **Unique Constraint:** Prevents duplicate entries (one product per customer)
- **Easy Removal:** Customers can remove items from wishlist at any time
- **Profile Integration:** Wishlist is accessible from customer profile section
- **Cross-Session Access:** Wishlist persists across different devices and sessions

### 1.4 API Endpoints

**Add to Wishlist:**
```
POST /api/wishlist/add.php
Request Body: {
    "product_id": 123
}
Authentication: Required (Customer JWT token)
```

**Get All Wishlist Items:**
```
GET /api/wishlist/get-all.php
Authentication: Required (Customer JWT token)
Response: Array of wishlist items with product details
```

**Remove from Wishlist:**
```
DELETE /api/wishlist/remove.php
Request Body: {
    "product_id": 123
}
Authentication: Required (Customer JWT token)
```

**Clear Entire Wishlist:**
```
DELETE /api/wishlist/clear.php
Authentication: Required (Customer JWT token)
```

### 1.5 Business Logic

1. Customer must be logged in to use wishlist
2. System retrieves customer_id from JWT token
3. When adding to wishlist, system checks if product already exists
4. If product exists, returns appropriate message
5. If product doesn't exist, creates new wishlist entry
6. Wishlist items are displayed with product images, names, prices, and availability
7. Out-of-stock products remain in wishlist but are marked accordingly
8. When product is deleted by supplier/admin, it's automatically removed from all wishlists (CASCADE)

### 1.6 User Interface Flow

1. Customer browses products on the website
2. Customer sees heart icon on each product card
3. Customer clicks heart icon to add product to wishlist
4. Heart icon changes color/state to indicate product is wishlisted
5. Customer navigates to profile section
6. Customer clicks "My Wishlist" to view all saved items
7. Customer can click heart icon again to remove from wishlist
8. Customer can add wishlisted items directly to cart

---

## 2. USER ADDRESS IMPLEMENTATION

### 2.1 Database Structure

**Table: address**

```sql
CREATE TABLE address (
    address_id INT(11) NOT NULL AUTO_INCREMENT,
    address_line TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    user_id INT(11) NOT NULL,
    PRIMARY KEY (address_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2.2 Purpose and Functionality

The address management system allows customers to save multiple delivery addresses in their account. This eliminates the need to re-enter address information for every order. Customers can save home address, office address, or any other frequently used delivery locations. During checkout, customers can select from their saved addresses, significantly streamlining the ordering process.

### 2.3 Key Features

- **Multiple Addresses:** Customers can save unlimited delivery addresses
- **Default Address:** One address can be marked as default for quick checkout
- **Complete Address Information:** Stores street address, city, state, postal code, and country
- **Easy Management:** Customers can add, edit, delete, and set default addresses
- **Checkout Integration:** Saved addresses appear as options during order placement
- **No Re-typing:** Customers never need to type the same address twice
- **Address Validation:** System validates address format before saving

### 2.4 API Endpoints

**Get All Addresses:**
```
GET /api/address/get-all.php
Authentication: Required (Customer JWT token)
Response: Array of all saved addresses with default flag
```

**Add New Address:**
```
POST /api/address/create.php
Request Body: {
    "address_line": "123 Main Street, Apt 4B",
    "city": "New York",
    "state": "NY",
    "postal_code": "10001",
    "country": "USA",
    "is_default": false
}
Authentication: Required (Customer JWT token)
```

**Update Address:**
```
PUT /api/address/update.php
Request Body: {
    "address_id": 5,
    "address_line": "456 Oak Avenue",
    "city": "Los Angeles",
    "state": "CA",
    "postal_code": "90001",
    "country": "USA"
}
Authentication: Required (Customer JWT token)
```

**Delete Address:**
```
DELETE /api/address/delete.php
Request Body: {
    "address_id": 5
}
Authentication: Required (Customer JWT token)
```

**Set Default Address:**
```
PUT /api/address/set-default.php
Request Body: {
    "address_id": 5
}
Authentication: Required (Customer JWT token)
```

### 2.5 Business Logic

1. Customer must be logged in to manage addresses
2. System retrieves user_id from JWT token
3. When adding new address, all fields are validated
4. If is_default is true, system unsets all other default flags for that user
5. When deleting default address, system automatically sets another address as default
6. During checkout, system displays all saved addresses
7. Customer selects an address or adds a new one
8. Selected address_id is linked to the order
9. Address information is preserved even if customer later deletes the address

### 2.6 User Interface Flow

**Adding Address:**
1. Customer navigates to profile/account settings
2. Customer clicks "Manage Addresses"
3. Customer clicks "Add New Address" button
4. Form appears with fields: Address Line, City, State, Postal Code, Country
5. Customer fills in address details
6. Customer optionally checks "Set as default address"
7. Customer clicks "Save Address"
8. Address is saved and appears in address list

**Using Address During Checkout:**
1. Customer adds items to cart and proceeds to checkout
2. Checkout page displays "Select Delivery Address" section
3. All saved addresses appear as selectable cards/options
4. Default address is pre-selected
5. Customer can select different address or add new one
6. Customer proceeds to payment with selected address
7. Order is created with selected address_id

---

## 3. PRODUCT REVIEW IMPLEMENTATION

### 3.1 Database Structure

**Table: product_review**

```sql
CREATE TABLE product_review (
    review_id INT(11) NOT NULL AUTO_INCREMENT,
    comment TEXT,
    rating INT(11) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    customer_id INT(11) NOT NULL,
    product_id INT(11) NOT NULL,
    PRIMARY KEY (review_id),
    FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    INDEX idx_customer_id (customer_id),
    INDEX idx_product_id (product_id),
    INDEX idx_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 3.2 Purpose and Functionality

The product review system allows customers to share their experiences and opinions about products they have purchased. Customers can rate products from 1 to 5 stars and write detailed comments. Reviews help other customers make informed purchasing decisions and provide valuable feedback to suppliers. The system displays average ratings and rating breakdowns for each product.

### 3.3 Key Features

- **Star Rating System:** Customers rate products from 1 to 5 stars
- **Written Reviews:** Customers can write detailed comments about their experience
- **One Review Per Product:** Each customer can submit only one review per product
- **Edit Capability:** Customers can edit their own reviews
- **Delete Option:** Customers can delete their own reviews
- **Average Rating Display:** System calculates and displays average rating for each product
- **Rating Breakdown:** Shows distribution of 5-star, 4-star, 3-star, 2-star, and 1-star reviews
- **Customer Information:** Reviews display customer name and profile picture
- **Timestamp:** Shows when review was submitted

### 3.4 API Endpoints

**Add Review:**
```
POST /api/products/add-review.php
Request Body: {
    "product_id": 123,
    "rating": 5,
    "comment": "Amazing product! Highly recommend.",
    "review_text": "I purchased this product last month and have been extremely satisfied..."
}
Authentication: Required (Customer JWT token)
Validation: Rating must be 1-5, customer can only review once per product
```

**Get Product Reviews:**
```
GET /api/products/get-reviews.php?product_id=123
Authentication: Not required (public)
Response: {
    "reviews": [
        {
            "review_id": 45,
            "rating": 5,
            "comment": "Great product!",
            "review_text": "Detailed review...",
            "created_at": "2024-01-15 10:30:00",
            "customer_name": "John Doe",
            "profile_picture": "url"
        }
    ],
    "stats": {
        "average_rating": 4.5,
        "total_reviews": 120,
        "rating_breakdown": {
            "5": 80,
            "4": 25,
            "3": 10,
            "2": 3,
            "1": 2
        }
    }
}
```

**Update Review:**
```
PUT /api/products/update-review.php
Request Body: {
    "review_id": 45,
    "rating": 4,
    "comment": "Updated review text"
}
Authentication: Required (Customer JWT token)
Validation: Customer can only update their own reviews
```

**Delete Review:**
```
DELETE /api/products/delete-review.php
Request Body: {
    "review_id": 45
}
Authentication: Required (Customer JWT token)
Validation: Customer can only delete their own reviews, Admin can delete any
```

### 3.5 Business Logic

1. Customer must be logged in to submit review
2. System retrieves customer_id from JWT token
3. System checks if customer has already reviewed this product
4. If review exists, returns error message
5. Rating must be between 1 and 5 (validated at database level)
6. Both comment and review_text fields are optional but at least one should be provided
7. System calculates average rating after each new review
8. Rating breakdown is calculated dynamically when displaying reviews
9. Reviews are displayed in reverse chronological order (newest first)
10. Customer name and profile picture are fetched from customer table

### 3.6 User Interface Flow

**Submitting Review:**
1. Customer navigates to product detail page
2. Customer scrolls to "Customer Reviews" section
3. Customer clicks "Write a Review" button
4. Review form appears with:
   - Star rating selector (1-5 stars)
   - Comment text area
   - Submit button
5. Customer selects star rating
6. Customer writes review text
7. Customer clicks "Submit Review"
8. Review is saved and appears in reviews list
9. Product's average rating is updated

**Viewing Reviews:**
1. Any visitor (logged in or not) can view reviews
2. Product page displays average rating prominently
3. Rating breakdown shows distribution (e.g., "80 customers gave 5 stars")
4. Individual reviews show:
   - Customer name and profile picture
   - Star rating
   - Review text
   - Date posted
5. Reviews are paginated if there are many
6. Customers can sort reviews by rating or date

**Editing Review:**
1. Customer views their own review
2. "Edit" button appears next to their review
3. Customer clicks "Edit"
4. Review form pre-fills with existing content
5. Customer modifies rating or text
6. Customer clicks "Update Review"
7. Review is updated in database

---

## Integration Summary

### How These Features Work Together:

1. **Customer Journey:**
   - Customer browses products
   - Adds interesting products to wishlist (heart button)
   - Reads reviews from other customers
   - Adds product to cart
   - Proceeds to checkout
   - Selects from saved addresses (no re-typing)
   - Completes order
   - After receiving product, writes review

2. **Data Flow:**
   - Wishlist links customer_id → product_id
   - Address links user_id → address details
   - Review links customer_id → product_id with rating
   - Orders link customer_id → address_id

3. **User Experience Benefits:**
   - Wishlist: Save products for later without commitment
   - Addresses: Fast checkout without re-entering information
   - Reviews: Make informed decisions based on other customers' experiences

---

## Security Considerations

### Wishlist:
- JWT token authentication required
- Customers can only access their own wishlist
- SQL injection prevention through prepared statements

### Address:
- JWT token authentication required
- Customers can only view/edit their own addresses
- Address validation prevents invalid data
- Addresses are preserved in orders even if deleted later

### Reviews:
- JWT token authentication required for submission
- One review per customer per product (database constraint)
- Customers can only edit/delete their own reviews
- Rating validation (1-5) at database level
- XSS prevention through input sanitization

---

*These three features are essential components of the Style Up E-Commerce System, providing customers with convenient tools for product discovery, streamlined checkout, and informed purchasing decisions.*
