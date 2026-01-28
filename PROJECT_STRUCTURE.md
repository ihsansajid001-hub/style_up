# 📁 Style Up - Project Structure

## Overview

The project is now organized into separate **frontend** and **backend** folders for better maintainability and deployment.

```
style-up/
├── frontend/              # React + TypeScript Frontend
├── backend/               # PHP + MySQL Backend
├── guidelines/            # Development guidelines
└── [documentation files]  # Setup and reference docs
```

---

## 🎨 Frontend Structure

```
frontend/
├── components/                 # React Components
│   ├── admin/                 # Admin Dashboard Components
│   │   ├── ActivityLogs.tsx
│   │   ├── AdminNotifications.tsx
│   │   ├── AnalyticsDashboard.tsx
│   │   ├── OrderManagement.tsx
│   │   ├── PendingApproval.tsx
│   │   ├── ProductManagement.tsx
│   │   ├── SupplierManagement.tsx
│   │   ├── TrashManagement.tsx
│   │   └── UserManagement.tsx
│   │
│   ├── supplier/              # Supplier Dashboard Components
│   │   └── SupplierOrderManagement.tsx
│   │
│   ├── ui/                    # Reusable UI Components (Radix UI)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   └── [40+ more components]
│   │
│   ├── AboutPage.tsx
│   ├── AddProductModal.tsx
│   ├── AdminDashboard.tsx
│   ├── AdminLoginPage.tsx
│   ├── AdminNavbar.tsx
│   ├── CheckoutPage.tsx
│   ├── ContactPage.tsx
│   ├── DecorationsPage.tsx
│   ├── FashionPage.tsx
│   ├── Footer.tsx
│   ├── HomePage.tsx
│   ├── LoginPage.tsx
│   ├── Navbar.tsx
│   ├── OrderHistoryPage.tsx
│   ├── OrderTrackingPage.tsx
│   ├── ProductCard.tsx
│   ├── ProductDetailPage.tsx
│   ├── RegisterPage.tsx
│   ├── ShopPage.tsx
│   ├── ShoppingCartPage.tsx
│   ├── SupplierDashboard.tsx
│   ├── UserProfilePage.tsx
│   └── WishlistPage.tsx
│
├── lib/                       # Utilities & Context Providers
│   ├── activity-logger.ts     # Activity logging
│   ├── admin-auth-context.tsx # Admin authentication
│   ├── api-service.ts         # API communication
│   ├── auth-context.tsx       # User authentication
│   ├── cart-context.tsx       # Shopping cart state
│   ├── data-store.ts          # Centralized data management
│   ├── mock-data.ts           # Mock data for development
│   ├── notification-service.ts # Notifications
│   ├── orders-data.ts         # Order data
│   ├── reviews-context.tsx    # Product reviews
│   ├── theme-context.tsx      # Theme management
│   ├── trash-manager.ts       # Trash/restore functionality
│   └── wishlist-context.tsx   # Wishlist state
│
├── styles/                    # Global Styles
│   └── globals.css           # Tailwind + custom styles
│
├── src/                       # Entry Point
│   └── main.tsx              # React app initialization
│
├── App.tsx                    # Main App Component
├── index.html                 # HTML Template
├── package.json               # Dependencies
├── vite.config.ts            # Vite Configuration
├── tailwind.config.js        # Tailwind Configuration
├── tsconfig.json             # TypeScript Configuration
├── tsconfig.node.json        # TypeScript Node Configuration
├── postcss.config.js         # PostCSS Configuration
├── .env.example              # Environment Variables Template
└── README.md                 # Frontend Documentation
```

---

## 🔧 Backend Structure

```
backend/
├── api/                       # API Endpoints
│   └── auth/                 # Authentication Endpoints
│       ├── login.php         # User login
│       ├── register.php      # User registration
│       ├── logout.php        # User logout
│       └── verify-token.php  # JWT token verification
│
├── config/                    # Configuration Files
│   ├── database.php          # Database connection
│   ├── cors.php              # CORS headers
│   └── constants.php         # Application constants
│
├── includes/                  # Helper Classes
│   ├── Auth.class.php        # Authentication handler
│   ├── Database.class.php    # Database wrapper
│   ├── Response.class.php    # API response formatter
│   └── Validator.class.php   # Input validation
│
├── database/                  # Database Files
│   └── schema.sql            # Database schema (10 tables)
│
├── uploads/                   # File Uploads (create manually)
│   ├── products/             # Product images
│   ├── users/                # User avatars
│   └── temp/                 # Temporary files
│
├── .htaccess                 # Apache Configuration
├── index.php                 # API Router
├── test-connection.php       # Database Connection Test
└── README.md                 # Backend Documentation
```

---

## 📚 Documentation Files (Root)

```
style-up/
├── START_HERE.md             # Quick start guide (read first!)
├── SETUP_GUIDE.md            # Complete setup instructions
├── QUICK_REFERENCE.md        # Quick reference card
├── PROJECT_STRUCTURE.md      # This file
├── README.md                 # Project overview
├── INSTALLATION.md           # Detailed installation
├── BACKEND_SETUP.md          # Backend API details
├── DATABASE_SETUP.md         # Database schema
├── DEPLOYMENT.md             # Deployment guide
└── Attributions.md           # Credits and licenses
```

---

## 🗄️ Database Structure

### Tables Created by schema.sql:

1. **users** - User accounts (customers, suppliers, admins)
2. **suppliers** - Supplier business information
3. **categories** - Product categories
4. **products** - Product catalog
5. **orders** - Customer orders
6. **order_items** - Order line items
7. **reviews** - Product reviews and ratings
8. **wishlist** - User wishlists
9. **activity_logs** - System activity tracking
10. **notifications** - User notifications

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify-token` - Verify JWT token

### Future Endpoints (To be implemented)
- Products CRUD
- Orders management
- User management
- Supplier management
- Reviews management
- Admin operations

---

## 🚀 Running the Application

### Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```

### Backend (XAMPP/WAMP)
```bash
# Copy backend folder to web server
xcopy /E /I backend C:\xampp\htdocs\styleup-api

# Import database
# Visit: http://localhost/phpmyadmin
# Import: backend/database/schema.sql

# Test connection
# Visit: http://localhost/styleup-api/test-connection.php
```

---

## 📦 Dependencies

### Frontend
- **React 18.3** - UI library
- **TypeScript 5.7** - Type safety
- **Vite 6.0** - Build tool
- **Tailwind CSS 4.0** - Styling
- **Motion** - Animations
- **Radix UI** - Components
- **Recharts** - Charts

### Backend
- **PHP 8.0+** - Server language
- **MySQL 8.0+** - Database
- **Apache/Nginx** - Web server
- **PDO** - Database abstraction

---

## 🔒 Security Features

### Frontend
- JWT token storage
- XSS protection
- Input validation
- Secure routing

### Backend
- Password hashing (bcrypt)
- JWT authentication
- SQL injection prevention (PDO)
- CORS protection
- Input sanitization

---

## 🎯 Key Features

### Customer Features
- Product browsing & search
- Shopping cart
- Wishlist
- Checkout & payment
- Order tracking
- Product reviews
- User profile

### Supplier Features
- Product management
- Order management
- Sales analytics
- Inventory tracking

### Admin Features
- User management
- Product approval
- Order management
- Supplier approval
- Analytics dashboard
- Activity logs
- System notifications

---

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: xs, sm, md, lg, xl, 2xl
- Touch-friendly interfaces
- Optimized images
- Fast loading times

---

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost/styleup-api |
| phpMyAdmin | http://localhost/phpmyadmin |
| Test Connection | http://localhost/styleup-api/test-connection.php |

---

## 📝 Configuration Files

### Frontend
- `vite.config.ts` - Vite settings
- `tailwind.config.js` - Tailwind customization
- `tsconfig.json` - TypeScript settings
- `.env` - Environment variables

### Backend
- `config/database.php` - Database credentials
- `config/cors.php` - CORS settings
- `config/constants.php` - App constants
- `.htaccess` - Apache rules

---

## 🔄 Development Workflow

1. **Frontend Development**
   - Edit files in `frontend/`
   - Hot reload with Vite
   - Test in browser

2. **Backend Development**
   - Edit files in `backend/`
   - Test with Postman/curl
   - Check phpMyAdmin for data

3. **Database Changes**
   - Update `backend/database/schema.sql`
   - Re-import in phpMyAdmin
   - Update API endpoints

---

## 📊 File Counts

- **Frontend Components**: 60+ files
- **Backend API Files**: 10+ files
- **UI Components**: 50+ Radix UI components
- **Context Providers**: 7 files
- **Database Tables**: 10 tables
- **Documentation Files**: 10+ files

---

## 🎨 Design Assets

### Fonts
- Playfair Display (headings)
- Cormorant Garamond (body)

### Colors
- Primary: #8B7355
- Background: #FFFFFF
- Secondary: #F5F1ED

### Icons
- Lucide React icon library
- 1000+ icons available

---

## 🚀 Deployment

### Frontend
- Build: `npm run build`
- Output: `frontend/dist/`
- Deploy to: Vercel, Netlify, AWS S3

### Backend
- Upload to: Shared hosting, VPS
- Configure: Database, CORS, paths
- Enable: HTTPS, caching

---

**This structure provides clear separation of concerns and makes the project easy to maintain and deploy!** 🎉
