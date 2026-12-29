# Technical Implementation - Style Up E-Commerce System

## 1. Technical Implementation

### 1.1 Technologies Used

| Technology | Purpose |
|------------|---------|
| **React** | React is used as the primary frontend framework to build a dynamic, component-based user interface. It enables efficient rendering and state management across all modules including customer shopping, supplier dashboards, and admin panels. React's virtual DOM ensures optimal performance and seamless user interactions. |
| **TypeScript** | TypeScript adds static typing to JavaScript, providing type safety and reducing runtime errors during development. It improves code quality, maintainability, and developer productivity by catching errors at compile-time rather than runtime. TypeScript is used throughout the frontend codebase. |
| **Vite** | Vite serves as the build tool and development server for the React application. It provides instant hot module replacement (HMR), fast build times, and optimized production bundles. Vite significantly improves the development experience with near-instant server startup and lightning-fast updates. |
| **Tailwind CSS** | Tailwind CSS is used for styling the entire application with utility-first CSS classes. It enables rapid UI development with consistent design patterns, responsive layouts, and custom theming. Tailwind ensures a professional, modern interface across all screen sizes without writing custom CSS. |
| **PHP** | PHP handles all server-side processing, including form submission, session management, authentication, and execution of SQL queries. It acts as the bridge between the frontend interface and the MySQL database, enabling dynamic content rendering, real-time data processing, and secure API endpoints for all modules. |
| **MySQL** | MySQL is used as the relational database management system to store and manage structured application data. It ensures data consistency, integrity, and efficient retrieval of information such as users, customers, suppliers, products, orders, payments, reviews, and activity logs across 19 interconnected tables. |
| **phpMyAdmin** | phpMyAdmin is used to manage the MySQL database through a graphical interface. It allows efficient table creation, relationship management, query testing, and database monitoring during development and implementation. It provides visual tools for database administration and optimization. |
| **Apache (XAMPP)** | Apache, configured through XAMPP, provides the local development environment required to run PHP scripts and manage database connections. It simulates a real-world server setup with proper .htaccess configuration, URL rewriting, and CORS handling, enabling comprehensive testing and debugging before deployment. |
| **RESTful API** | The system implements a RESTful API architecture for communication between frontend and backend. All data exchanges follow REST principles with proper HTTP methods (GET, POST, PUT, DELETE), JSON data format, and stateless authentication using JWT tokens. |
| **JWT Authentication** | JSON Web Tokens (JWT) are used for secure, stateless authentication across the system. Tokens are generated upon login and validated on each API request, ensuring secure access control for customers, suppliers, and administrators without maintaining server-side sessions. |

---

### 1.2 Functional Requirements

| Feature | Description |
|---------|-------------|
| **User Registration and Authentication** | The system enables users to register themselves as customers or suppliers by providing necessary personal details including email, password, full name, and phone number. Customer and supplier data are stored in separate database tables (customer and supplier) linked to a base users table. After successful registration, user credentials are securely stored in the MySQL database with hashed passwords using bcrypt. The system validates user login using email and password. After successful validation, a JWT token is generated to maintain user identity across sessions. The authentication system supports role-based access with three distinct user types: CUSTOMER, SUPPLIER, and ADMIN, each stored and managed separately. |
| **Role-Based Access Control** | The system enforces strict role-based access control to ensure security and proper workflow management. Customers can only access shopping functionalities including product browsing, cart management, wishlist, order placement, and order tracking. Suppliers can only manage their own products, view associated orders, and access supplier-specific analytics. Administrators are granted full system privileges including user management, product approval, order oversight, and system configuration. The system uses JWT token validation to authenticate user roles before allowing access to dashboards and restricted modules. Each API endpoint validates the user's role and permissions before processing requests. |
| **Separate Customer and Supplier Management** | The system maintains separate database tables for customers and suppliers to store role-specific information. The customer table stores full_name, phone, date_of_birth, email, and profile_picture. The supplier table stores business_name, contact, approval_status, total_products, total_earnings, and approval_date. Both tables are linked to the users table via user_id foreign key, ensuring proper data separation while maintaining authentication consistency. This architecture allows for distinct workflows and data management for each user type. |
| **Multiple Saved Addresses** | The system provides a dedicated address table allowing customers to save unlimited delivery addresses. Each address includes address_line, city, state, postal_code, country, and is_default flag. Customers can add, edit, delete, and set default addresses through dedicated API endpoints. During checkout, customers can select from their saved addresses, eliminating the need to re-enter delivery information for every order. The system ensures at least one address is marked as default for streamlined checkout. |
| **Product Browsing and Viewing** | The system enables customers to browse products across multiple categories including Fashion, Paintings, Decorations, Accessories, and Furniture. Product displays dynamically show relevant information including product images (up to 6 per product), name, price, original price, discount percentage, stock quantity, description, and average rating. All product data is fetched from the database in real-time. Products are organized by categories and can be filtered by various criteria. |
| **Product Image Management (Maximum 6 Images)** | The system supports multiple product images with a strict maximum limit of 6 images per product. Images are stored in the product_images table with fields for image_url, is_primary, and display_order. Suppliers can upload images during product creation or add additional images later through the add-images API endpoint. The system validates image count before allowing uploads and returns an error if the limit is exceeded. One image is designated as primary for thumbnail displays. Images can be reordered and deleted individually. |
| **Product Reviews and Ratings** | Customers can submit reviews for products they have purchased, providing ratings from 1 to 5 stars along with written comments. Reviews are stored in the product_review table linking customer_id and product_id. Each customer can submit only one review per product. The system calculates and displays average ratings and rating breakdowns (5★, 4★, 3★, 2★, 1★) for each product. Customers can edit or delete their own reviews. Reviews include customer name and profile picture for authenticity. |
| **Product Filtering and Search** | The system provides comprehensive filtering mechanisms allowing customers to narrow product results based on specific criteria such as category, price range, availability, and ratings. Filtering is implemented through dynamic SQL queries that retrieve matching products from the database. The search functionality enables customers to find products by name or description using full-text search capabilities, significantly reducing time spent browsing and improving user experience. |
| **Shopping Cart Management** | The system provides persistent shopping cart functionality where customers can add selected items before checkout. Each customer has a dedicated cart stored in the cart table, with individual items stored in the cart_item table. Cart data persists across sessions and page reloads, stored in the database rather than browser storage. The system calculates total costs automatically and prevents customers from adding items exceeding current stock levels. Customers can update quantities, remove items, or clear the entire cart before purchase. Cart items are linked to the customer's account ensuring data persistence. |
| **Wishlist Management** | The system allows customers to save products to a wishlist for later reference by clicking a heart button on product cards. Wishlist items are stored in the wishlist table linking customer_id and product_id. The wishlist persists across sessions and is accessible from the customer's profile section. Customers can add or remove items at any time. The wishlist feature helps customers track products of interest without committing to immediate purchase. |
| **Order Processing** | The system processes cart items as structured orders during checkout. Upon order confirmation, a unique order_number is generated and stored in the orders table along with customer_id, address_id, total_amount, status, and shipping_method. Individual cart items are transferred to the order_item table with product_id, quantity, and price at time of purchase. The system automatically updates product stock quantities based on ordered amounts. Orders are linked to selected delivery addresses and payment methods. |
| **Order Tracking** | The system enables customers to view their complete order history and track the status of each order in real-time. Order statuses include PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED, and REFUNDED, displayed dynamically using data from the database. Customers can view order details including items purchased, quantities, prices, delivery address, and payment information. The order tracking interface provides transparency and keeps customers informed throughout the fulfillment process. |
| **Payment Method Management** | The system allows customers to save payment methods for future use through the payment_method table. Supported payment types include CREDIT_CARD, DEBIT_CARD, PAYPAL, and CASH_ON_DELIVERY. When saving card information, the system stores only the card_holder_name, card_last_four digits, and expiry_date for security. A checkbox option "Save for later" is provided during checkout, allowing customers to opt-in to saving payment information. Customers can save multiple payment methods and set one as default. Saved payment methods streamline future checkouts. |
| **Payment Processing and Tracking** | The system tracks all payment transactions in the payment table, recording payment_status (PENDING, COMPLETED, FAILED, REFUNDED), payment_date, subtotal, and linking to order_id and payment_method_id. Both successful and cancelled payments are logged for financial tracking and reconciliation. The payment system ensures proper order-payment relationships and maintains complete transaction history for customers, suppliers, and administrators. |
| **Product Management (Supplier Module)** | The system provides suppliers with a dedicated dashboard for managing their products. Suppliers can add new products with details including name, price, discount, description, category, stock quantity, and up to 6 images. They can edit product information, update prices and stock levels, and delete products as needed. The system ensures each product is associated with the supplier's unique supplier_id, preventing suppliers from editing other suppliers' products. All supplier products require admin approval before becoming visible to customers. |
| **Supplier Product Approval Workflow** | All products added by suppliers are initially set to approval_status = 'PENDING'. Administrators review pending products and can approve or reject them. Approved products become visible to customers, while rejected products remain hidden with rejection reasons provided to suppliers. This workflow ensures quality control and prevents inappropriate or fraudulent listings. The system sends notifications to suppliers when their products are approved or rejected. |
| **Order Management (Supplier Module)** | The system allows suppliers to view and manage orders containing their products. Suppliers can monitor order status, track revenue generated from completed orders, and view customer information for fulfillment purposes. The supplier dashboard displays order analytics including total sales, pending orders, and revenue trends. This module enables efficient order fulfillment and business performance monitoring. |
| **Administrative Management** | The system provides administrators with comprehensive control over all system entities. Administrators can manage users (customers and suppliers), approve or reject supplier accounts, manage product categories, approve or reject products, oversee all orders, track payments, and monitor system activity. The admin dashboard provides analytics and reporting tools for system oversight. Administrators can send notifications to users and suppliers, manage the trash/restore system, and configure system settings. |
| **Activity Logging and Monitoring** | The system maintains detailed activity logs in the activity_logs table, recording important actions such as product updates, account changes, admin approvals, order status changes, and payment transactions. Each log entry includes admin_id, user_id, order_id, action_type, timestamp, and description. Activity logs provide complete traceability, transparency, and accountability within the system, enabling administrators to audit system usage and troubleshoot issues. |
| **Trash and Restore System** | The system implements a soft-delete mechanism through the trash table, allowing administrators to delete and restore orders, users, and products. Deleted items are moved to trash with delete_date and deleted_by tracking. Items can be permanently deleted or restored from trash. This feature prevents accidental data loss and provides a safety net for administrative actions. |
| **Notification System** | The system provides real-time notifications stored in the notifications table. Notifications are sent for events such as new product submissions, order status changes, payment confirmations, and admin actions. Notifications include notification_type, message, is_read status, and links to relevant entities (user_id, order_id, product_id). Users can view and mark notifications as read from their dashboards. |

---

### 1.3 Non-Functional Requirements

| Requirement | Description |
|-------------|-------------|
| **Responsive Design** | The website is completely responsive across all devices including mobile phones, tablets, and desktop computers. The interface adapts seamlessly to different screen sizes using Tailwind CSS responsive utilities and React component design. All features including product browsing, cart management, checkout, and dashboards are fully functional on all screen sizes, providing a consistent user-friendly experience regardless of device. |
| **Fast Performance** | The system is optimized for fast page load times with no significant delays. Database queries are indexed and optimized for quick responses even as data volume increases. React's virtual DOM ensures efficient UI updates. Vite's build optimization produces minimal bundle sizes. Images are lazy-loaded and optimized. API responses are cached where appropriate. The system maintains sub-second response times for most operations. |
| **Security** | The system implements comprehensive security measures including password hashing using bcrypt, JWT token-based authentication, role-based authorization, SQL injection prevention through prepared statements, XSS protection through input sanitization, CORS configuration for API security, and secure session management. Sensitive data such as passwords and payment information are never stored in plain text. API endpoints validate user permissions before processing requests. |
| **Code Quality and Maintainability** | The system follows clean code principles with organized PHP files, modular React components, and well-structured database tables. TypeScript provides type safety and self-documenting code. The codebase is organized into logical modules (auth, products, orders, cart, payment, admin) for easy navigation. Modular design allows deploying changes or patches without affecting other parts of the system. Code comments and documentation ensure maintainability. |
| **Consistency in UI/UX** | Uniform design patterns, button styles, form layouts, color schemes, and typography ensure a professional and cohesive look across all pages. Tailwind CSS provides consistent spacing, sizing, and styling. React components are reusable ensuring interface consistency. Navigation patterns are predictable and intuitive. Error messages and feedback are standardized. The design system maintains visual harmony throughout the application. |
| **Browser Compatibility** | The system is tested and verified to function correctly across modern browsers including Google Chrome, Mozilla Firefox, Microsoft Edge, and Safari. React and TypeScript ensure cross-browser JavaScript compatibility. CSS is vendor-prefixed where necessary. The application uses standard web APIs and avoids browser-specific features. Polyfills are included for older browser support where needed. |
| **Data Backup and Recovery** | The database structure supports regular backup procedures to prevent data loss. The MySQL database can be exported and backed up using phpMyAdmin or automated scripts. The schema includes proper foreign key relationships ensuring referential integrity. Recovery mechanisms enable system restoration in case of unexpected failures. Database transactions ensure data consistency during critical operations. |
| **Scalability** | The system architecture supports horizontal and vertical scaling. The database schema is normalized to handle growing data volumes efficiently. API endpoints are stateless enabling load balancing. The React frontend can be deployed to CDN for global distribution. The modular codebase allows adding new features without major refactoring. Indexes on database tables ensure query performance remains consistent as data grows. |
| **API Documentation** | All API endpoints are documented with clear descriptions of request methods, required parameters, authentication requirements, response formats, and error codes. The RESTful API follows consistent naming conventions and response structures. API documentation enables frontend developers to integrate with backend services efficiently and facilitates future maintenance and updates. |
| **Error Handling** | The system implements comprehensive error handling at all levels. Frontend validation prevents invalid data submission. Backend validation provides detailed error messages. Database errors are caught and logged. API responses include appropriate HTTP status codes and error descriptions. User-friendly error messages guide users to correct issues. System errors are logged for administrator review and debugging. |
| **Database Integrity** | The database enforces referential integrity through foreign key constraints. Cascading deletes and updates are configured appropriately. Unique constraints prevent duplicate entries. Check constraints validate data ranges (e.g., ratings 1-5). Transactions ensure atomic operations. The database schema follows normalization principles to eliminate redundancy and maintain consistency. |

---

## Database Structure

The Style Up system uses 19 interconnected database tables organized into four main modules:

### User Management Module (5 tables)
- **users** - Base authentication table
- **customer** - Customer-specific data
- **supplier** - Supplier-specific data  
- **address** - Multiple saved addresses per user
- **wishlist** - Customer wishlist items

### Product Management Module (5 tables)
- **category** - Product categories
- **products** - Product information
- **product_images** - Multiple images per product (max 6)
- **product_review** - Customer reviews and ratings
- **cart** - Customer shopping carts
- **cart_item** - Items in shopping carts

### Order & Payment Management Module (4 tables)
- **orders** - Order information
- **order_item** - Items in each order
- **payment** - Payment transactions
- **payment_method** - Saved payment methods

### Admin Management Module (5 tables)
- **admin** - Administrator accounts
- **activity_logs** - System activity tracking
- **notifications** - User notifications
- **trash** - Soft-deleted items

All tables use InnoDB engine with proper foreign key relationships, indexes, and constraints to ensure data integrity and optimal performance.

---

## API Architecture

The system implements a RESTful API with the following endpoint categories:

- **Authentication APIs** - Registration, login, token verification
- **Product APIs** - Browse, search, filter, reviews, images
- **Cart APIs** - Add, update, remove, clear cart items
- **Order APIs** - Create orders, track status, view history
- **Payment APIs** - Process payments, save methods, manage cards
- **Address APIs** - CRUD operations for saved addresses
- **Wishlist APIs** - Add, remove, view wishlist items
- **Supplier APIs** - Product management, order tracking
- **Admin APIs** - User management, approvals, system oversight

All APIs use JWT authentication, JSON data format, and proper HTTP status codes.

---

*This technical implementation document provides a comprehensive overview of the Style Up E-Commerce System's architecture, technologies, and requirements.*
