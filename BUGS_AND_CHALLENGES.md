# 5.2 Bugs & Challenges

When we were working on the Style Up platform and trying to get it right, we encountered several technical problems and challenges. We fixed these problems one by one to ensure the Style Up platform kept working smoothly.

## 1. Session Management and Role-Based Access Control

We had a critical security problem with session management and role-based access control. Some pages on our website were supposed to be restricted to specific user roles (customers, suppliers, or administrators). However, unauthorized users could still access them by directly typing the URL in the browser address bar. This was a serious security vulnerability that allowed unauthorized access to sensitive areas like the admin dashboard and supplier product management. We fixed this problem by implementing JWT token-based authentication and adding role verification checks at the start of each API endpoint. Now, every protected route validates the user's token and role before allowing access, ensuring proper security throughout the system.

## 2. Stock Synchronization During Order Processing

We encountered another significant problem with inventory management when processing orders. At first, the stock numbers were not updating correctly after an order was completed, leading to overselling and inventory discrepancies. Products showed as available even when they were out of stock. We fixed this by implementing database transactions that automatically update the stock quantity in the products table immediately when an order is confirmed. The system now deducts the ordered quantity from available stock and links it properly to the order_item table. This ensures that stock numbers are always accurate and prevents customers from ordering unavailable items.

## 3. Database Relationship and Foreign Key Constraints

We had to solve a complex problem with database relationships and referential integrity. The problem was with how different tables in the database connected to each other, particularly the relationships between users, customers, suppliers, products, orders, and payments. Initially, deleting a user would cause errors because related records in other tables were not handled properly. We fixed this by carefully reviewing and configuring all foreign key constraints with appropriate CASCADE and SET NULL rules. For example, when a customer is deleted, their addresses and wishlist items are automatically removed, but their order history is preserved. This ensured proper data integrity and prevented orphaned records throughout the database.

## 4. Cross-Browser Compatibility and UI Consistency

We had to deal with another challenging problem regarding User Interface consistency across different browsers. At first, the User Interface did not look the same on Chrome, Firefox, Safari, and Edge. The spacing, alignment, and some interactive elements were not rendering correctly, creating a poor user experience. We fixed this by standardizing our CSS rules using Tailwind CSS utility classes, implementing proper vendor prefixes, and testing thoroughly on all major browsers. We also ensured that React components rendered consistently regardless of the browser. The User Interface now looks professional and functions identically across all modern browsers.

## 5. Performance Optimization for Dashboard Analytics

Another technical challenge we overcame was related to performance when loading the dashboard and analytics pages. Initially, the admin and supplier dashboards were loading very slowly because they were executing multiple complex SQL queries to calculate statistics like total sales, pending orders, revenue trends, and product analytics. Some queries were taking several seconds to complete, making the dashboards unusable. We resolved this by optimizing the SQL queries with proper indexing, using JOIN operations instead of multiple separate queries, and implementing query result caching where appropriate. We also added database indexes on frequently queried columns like order_date, status, and supplier_id. These optimizations reduced dashboard load times from several seconds to under one second, significantly improving the user experience.

---

*These challenges taught us valuable lessons about security, data integrity, performance optimization, and cross-browser compatibility. Each problem we solved made the Style Up platform more robust and reliable.*
