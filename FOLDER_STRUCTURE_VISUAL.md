# 📁 Style Up - Visual Folder Structure

## 🎯 Overview

```
style-up/
│
├── 📱 frontend/          ← React + TypeScript Application
├── 🔧 backend/           ← PHP + MySQL API
├── 📋 guidelines/        ← Development Guidelines
└── 📚 [docs]             ← Documentation Files
```

---

## 📱 Frontend Folder (React + TypeScript)

```
frontend/
│
├── 📦 components/                    # React Components (60+ files)
│   │
│   ├── 👨‍💼 admin/                      # Admin Dashboard (9 files)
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
│   ├── 🏪 supplier/                   # Supplier Dashboard (1 file)
│   │   └── SupplierOrderManagement.tsx
│   │
│   ├── 🎨 ui/                         # Reusable UI Components (50+ files)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   └── [45+ more Radix UI components]
│   │
│   └── 📄 [Page Components]           # Main Pages (35+ files)
│       ├── HomePage.tsx
│       ├── ShopPage.tsx
│       ├── ProductDetailPage.tsx
│       ├── ShoppingCartPage.tsx
│       ├── CheckoutPage.tsx
│       ├── LoginPage.tsx
│       ├── RegisterPage.tsx
│       ├── AdminDashboard.tsx
│       ├── SupplierDashboard.tsx
│       └── [26+ more pages]
│
├── 🛠️ lib/                           # Utilities & Contexts (15 files)
│   ├── auth-context.tsx              # User authentication
│   ├── admin-auth-context.tsx        # Admin authentication
│   ├── cart-context.tsx              # Shopping cart state
│   ├── wishlist-context.tsx          # Wishlist state
│   ├── reviews-context.tsx           # Product reviews
│   ├── theme-context.tsx             # Theme management
│   ├── api-service.ts                # API communication
│   ├── data-store.ts                 # Data management
│   ├── activity-logger.ts            # Activity logging
│   ├── notification-service.ts       # Notifications
│   ├── trash-manager.ts              # Trash/restore
│   ├── mock-data.ts                  # Mock data
│   ├── orders-data.ts                # Order data
│   ├── paintings-data.ts             # Paintings data
│   └── real-orders.ts                # Real orders
│
├── 🎨 styles/                        # Global Styles
│   └── globals.css                   # Tailwind + custom CSS
│
├── 🚀 src/                           # Entry Point
│   └── main.tsx                      # React initialization
│
├── 📄 App.tsx                        # Main App Component
├── 🌐 index.html                     # HTML Template
│
├── ⚙️ Configuration Files
│   ├── package.json                  # Dependencies
│   ├── vite.config.ts                # Vite config
│   ├── tailwind.config.js            # Tailwind config
│   ├── tsconfig.json                 # TypeScript config
│   ├── tsconfig.node.json            # TypeScript Node config
│   ├── postcss.config.js             # PostCSS config
│   └── .env.example                  # Environment template
│
└── 📚 README.md                      # Frontend Documentation
```

**Total Frontend Files:** ~150+ files

---

## 🔧 Backend Folder (PHP + MySQL)

```
backend/
│
├── 🔌 api/                           # API Endpoints
│   │
│   └── 🔐 auth/                      # Authentication (4 files)
│       ├── login.php                 # User login
│       ├── register.php              # User registration
│       ├── logout.php                # User logout
│       └── verify-token.php          # JWT verification
│
├── ⚙️ config/                        # Configuration (3 files)
│   ├── database.php                  # Database connection
│   ├── cors.php                      # CORS headers
│   └── constants.php                 # App constants
│
├── 🛠️ includes/                      # Helper Classes (4 files)
│   ├── Auth.class.php                # Authentication handler
│   ├── Database.class.php            # Database wrapper
│   ├── Response.class.php            # API response formatter
│   └── Validator.class.php           # Input validation
│
├── 🗄️ database/                      # Database Files
│   └── schema.sql                    # Database schema (10 tables)
│
├── 📁 uploads/                       # File Uploads (create manually)
│   ├── products/                     # Product images
│   ├── users/                        # User avatars
│   └── temp/                         # Temporary files
│
├── 🌐 index.php                      # API Router
├── ⚙️ .htaccess                      # Apache Configuration
├── 🧪 test-connection.php            # Database Test
└── 📚 README.md                      # Backend Documentation
```

**Total Backend Files:** ~15 files

---

## 📚 Documentation Files (Root)

```
style-up/
│
├── 📋 guidelines/                    # Development Guidelines
│   └── Guidelines.md
│
└── 📄 Documentation Files
    ├── ⭐ START_HERE.md              # Quick start (READ FIRST!)
    ├── 📖 SETUP_GUIDE.md             # Complete setup guide
    ├── ⚡ QUICK_REFERENCE.md         # Quick reference card
    ├── 📁 PROJECT_STRUCTURE.md       # Detailed structure
    ├── ✅ REORGANIZATION_COMPLETE.md # Reorganization info
    ├── 🎨 FOLDER_STRUCTURE_VISUAL.md # This file
    ├── 📘 README.md                  # Project overview
    ├── 🔧 INSTALLATION.md            # Installation guide
    ├── 🔌 BACKEND_SETUP.md           # Backend details
    ├── 🗄️ DATABASE_SETUP.md          # Database schema
    ├── 🚀 DEPLOYMENT.md              # Deployment guide
    └── 📝 Attributions.md            # Credits
```

**Total Documentation Files:** 12 files

---

## 🗄️ Database Structure (10 Tables)

```sql
styleup_db
│
├── 👥 users                  # User accounts
├── 🏪 suppliers              # Supplier information
├── 📂 categories             # Product categories
├── 📦 products               # Product catalog
├── 🛒 orders                 # Customer orders
├── 📋 order_items            # Order line items
├── ⭐ reviews                # Product reviews
├── ❤️ wishlist               # User wishlists
├── 📊 activity_logs          # System activity
└── 🔔 notifications          # User notifications
```

---

## 📊 File Statistics

| Category | Count |
|----------|-------|
| **Frontend** | |
| React Components | 60+ files |
| UI Components | 50+ files |
| Context Providers | 7 files |
| Utility Files | 8 files |
| Config Files | 7 files |
| **Backend** | |
| API Endpoints | 4 files |
| Config Files | 3 files |
| Helper Classes | 4 files |
| Database Files | 1 file |
| **Database** | |
| Tables | 10 tables |
| **Documentation** | |
| Doc Files | 12 files |
| **Total** | **~150+ files** |

---

## 🎯 Key Folders Explained

### 📱 `frontend/components/`
Contains all React components:
- **admin/** - Admin dashboard components
- **supplier/** - Supplier dashboard components
- **ui/** - Reusable UI components (buttons, cards, dialogs, etc.)
- **[pages]** - Main page components (HomePage, ShopPage, etc.)

### 🛠️ `frontend/lib/`
Contains utilities and context providers:
- **Contexts** - State management (auth, cart, wishlist)
- **Services** - API communication, logging, notifications
- **Data** - Mock data and data stores

### 🔌 `backend/api/`
Contains API endpoints organized by feature:
- **auth/** - Authentication endpoints
- *[Future]* - products/, orders/, users/, etc.

### ⚙️ `backend/config/`
Contains configuration files:
- **database.php** - Database connection
- **cors.php** - CORS headers
- **constants.php** - App constants

### 🛠️ `backend/includes/`
Contains helper classes:
- **Auth.class.php** - Authentication logic
- **Response.class.php** - API responses
- **Validator.class.php** - Input validation
- **Database.class.php** - Database wrapper

---

## 🚀 Quick Navigation

### Working on Frontend?
```bash
cd frontend
npm run dev
```
Edit files in: `frontend/components/`, `frontend/lib/`

### Working on Backend?
```bash
cd backend
# Edit PHP files
# Test at: http://localhost/styleup-api
```
Edit files in: `backend/api/`, `backend/config/`

### Need Documentation?
All docs are in the root folder:
- Quick start: `START_HERE.md`
- Setup: `SETUP_GUIDE.md`
- Reference: `QUICK_REFERENCE.md`

---

## 🎨 Color Legend

- 📱 Frontend / React
- 🔧 Backend / PHP
- 🗄️ Database / MySQL
- 📚 Documentation
- ⚙️ Configuration
- 🛠️ Utilities
- 🔌 API
- 🎨 Styling
- 👥 Users
- 🏪 Suppliers
- 📦 Products
- 🛒 Orders

---

## ✅ Folder Organization Benefits

### 1. **Clear Separation**
- Frontend and backend are completely separate
- Easy to understand what goes where

### 2. **Independent Development**
- Frontend team works in `frontend/`
- Backend team works in `backend/`
- No conflicts or confusion

### 3. **Easy Deployment**
- Deploy frontend to Vercel/Netlify
- Deploy backend to PHP hosting
- Can be on different servers

### 4. **Scalability**
- Easy to add new features
- Clear structure for new developers
- Maintainable codebase

### 5. **Professional Structure**
- Industry-standard organization
- Easy to navigate
- Well-documented

---

## 🎯 Where to Find Things

| What | Where |
|------|-------|
| React components | `frontend/components/` |
| State management | `frontend/lib/*-context.tsx` |
| API calls | `frontend/lib/api-service.ts` |
| Styles | `frontend/styles/globals.css` |
| Config | `frontend/vite.config.ts` |
| Login API | `backend/api/auth/login.php` |
| Database config | `backend/config/database.php` |
| Database schema | `backend/database/schema.sql` |
| Setup guide | `START_HERE.md` |
| Quick reference | `QUICK_REFERENCE.md` |

---

**This visual guide helps you navigate the project structure easily!** 🎉
