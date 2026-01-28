# Style Up - Modern E-Commerce Platform

<div align="center">

![Style Up Logo](https://img.shields.io/badge/Style%20Up-E--Commerce-8B7355?style=for-the-badge)

**A fully responsive, premium e-commerce platform for fashion and decorations**

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-06B6D4?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![PHP](https://img.shields.io/badge/PHP-8.0+-777BB4?style=flat&logo=php)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=flat&logo=mysql)](https://www.mysql.com/)

[Features](#features) • [Quick Start](#quick-start) • [Documentation](#documentation) • [Demo](#demo)

</div>

---

## 📖 Overview

**Style Up** is a modern, feature-rich e-commerce platform designed for selling premium fashion items and home decorations. Built with cutting-edge technologies, it offers a seamless shopping experience with an elegant light brown and white color scheme, smooth animations, and full responsiveness across all devices.

### 🎯 Key Highlights

- 🛍️ **Complete E-Commerce Solution** - Shopping cart, wishlist, checkout, order tracking
- 👥 **Three-Tier User System** - Customer, Supplier, and Admin roles
- 🎨 **Premium Design** - Elegant aesthetics with Cormorant Garamond & Playfair Display fonts
- 📱 **Fully Responsive** - Perfect experience on desktop, tablet, and mobile
- ⚡ **Real-Time Updates** - Live notifications and data synchronization
- 🔒 **Secure Authentication** - JWT-based auth with role-based access control
- 📊 **Comprehensive Dashboard** - Analytics, order management, and user insights
- 🚀 **Performance Optimized** - Fast loading with Vite and optimized assets

---

## ✨ Features

### 🛒 Customer Features
- **Product Browsing** - Browse fashion and decoration categories
- **Advanced Search** - Search with filters and sorting
- **Shopping Cart** - Add, update, remove items with real-time price calculation
- **Wishlist** - Save favorite products for later
- **Checkout Process** - Secure multi-step checkout with address management
- **Order Tracking** - Real-time order status updates
- **Product Reviews** - Rate and review purchased products
- **User Profile** - Manage personal information and preferences
- **Order History** - View all past and current orders

### 🏪 Supplier Features
- **Supplier Dashboard** - Manage products and view sales analytics
- **Product Management** - Add, edit, and delete products
- **Order Management** - View and process customer orders
- **Sales Analytics** - Track revenue and performance metrics
- **Approval Workflow** - Product approval before going live
- **Inventory Tracking** - Monitor stock levels

### 👨‍💼 Admin Features
- **Admin Dashboard** - Comprehensive system overview
- **User Management** - Manage customers, suppliers, and admins
- **Product Management** - Approve, edit, or reject supplier products
- **Supplier Management** - Approve or reject supplier applications
- **Order Management** - Monitor and manage all orders
- **Category Management** - Create and organize product categories
- **Analytics Dashboard** - Sales, revenue, and user analytics with charts
- **Activity Logs** - Track all system activities
- **Notification System** - Real-time admin notifications
- **Trash Management** - Restore or permanently delete items

### 🔐 Security Features
- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Granular permissions system
- **Password Encryption** - Bcrypt password hashing
- **CSRF Protection** - Cross-site request forgery prevention
- **XSS Protection** - Input sanitization and validation
- **Secure Sessions** - HTTPOnly and Secure cookie flags

---

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)
- **PHP** (v8.0 or higher)
- **MySQL** (v8.0 or higher)
- **Apache/Nginx** (or XAMPP/WAMP/MAMP)

### Installation

#### 1️⃣ Clone the Repository
```bash
git clone https://github.com/yourusername/style-up.git
cd style-up
```

#### 2️⃣ Install Frontend Dependencies
```bash
npm install
```

#### 3️⃣ Configure Environment
```bash
# Copy environment example file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

#### 4️⃣ Set Up Database
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE styleup_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import schema (see BACKEND_SETUP.md for details)
mysql -u root -p styleup_db < backend/database/schema.sql
```

#### 5️⃣ Configure Backend
```bash
# Copy backend files to web server
cp -r backend/* /path/to/your/webserver/styleup-api/

# Edit database configuration
nano backend/config/database.php
```

#### 6️⃣ Start Development Server
```bash
# Start frontend
npm run dev

# Visit http://localhost:5173
```

#### 7️⃣ Access the Application
- **Frontend**: http://localhost:5173
- **Admin Portal**: Press `Shift + Ctrl + A`
- **API Endpoint**: http://localhost/styleup-api

### Default Login Credentials

```
Admin:
Email: admin@styleup.com
Password: Admin@123

Test User:
Email: user@styleup.com
Password: User@123

Test Supplier:
Email: supplier@styleup.com
Password: Supplier@123
```

---

## 📚 Documentation

### Available Documentation

- **[INSTALLATION.md](./INSTALLATION.md)** - Complete installation guide
- **[BACKEND_SETUP.md](./BACKEND_SETUP.md)** - PHP & MySQL backend setup
- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Database schema and migrations
- **[Guidelines.md](./guidelines/Guidelines.md)** - Development guidelines

### Project Structure

```
style-up/
├── components/              # React components
│   ├── admin/              # Admin dashboard components
│   ├── supplier/           # Supplier dashboard components
│   └── ui/                 # Reusable UI components
├── lib/                    # Utilities and contexts
│   ├── auth-context.tsx    # User authentication
│   ├── admin-auth-context.tsx  # Admin authentication
│   ├── cart-context.tsx    # Shopping cart state
│   ├── wishlist-context.tsx    # Wishlist state
│   └── data-store.ts       # Centralized data management
├── styles/                 # Global styles
├── backend/                # PHP backend (separate)
├── public/                 # Static assets
└── dist/                   # Production build
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript 5.7** - Type-safe JavaScript
- **Tailwind CSS 4.0** - Utility-first CSS framework
- **Vite 6.0** - Build tool and dev server
- **Motion (Framer Motion)** - Animation library
- **Recharts** - Charts and analytics
- **Lucide React** - Icon library
- **Sonner** - Toast notifications

### Backend
- **PHP 8.0+** - Server-side language
- **MySQL 8.0+** - Relational database
- **Apache/Nginx** - Web server
- **JWT** - Authentication tokens
- **PDO** - Database abstraction

### UI Components
- **Radix UI** - Accessible component primitives
- **React Hook Form** - Form management
- **Date-fns** - Date utilities
- **Class Variance Authority** - Component variants

---

## 📦 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # TypeScript type checking
npm run format           # Format code with Prettier

# Maintenance
npm run clean            # Remove node_modules and dist
npm run reinstall        # Clean install dependencies
```

---

## 🎨 Design System

### Color Palette
```css
Primary: #8B7355 (Light Brown)
Background: #FFFFFF (White)
Secondary: #F5F1ED (Light Cream)
Accent: #6B5744 (Dark Brown)
Text: #2D2D2D (Dark Gray)
Muted: #8F8F8F (Gray)
```

### Typography
- **Headings**: Playfair Display
- **Body**: Cormorant Garamond
- **UI Elements**: System fonts (San Francisco, Segoe UI)

### Responsive Breakpoints
```css
xs: 475px
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

---

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register       Register new user
POST   /api/auth/login          User login
POST   /api/auth/logout         User logout
POST   /api/auth/verify-token   Verify JWT token
```

### Products
```
GET    /api/products/get-all           Get all products
GET    /api/products/get-by-id/:id     Get product details
POST   /api/products/create            Create product
PUT    /api/products/update/:id        Update product
DELETE /api/products/delete/:id        Delete product
GET    /api/products/search?q=query    Search products
```

### Orders
```
GET    /api/orders/get-by-user         Get user orders
POST   /api/orders/create              Create new order
PUT    /api/orders/update-status/:id   Update order status
GET    /api/orders/get-all             Get all orders (admin)
```

For complete API documentation, see [BACKEND_SETUP.md](./BACKEND_SETUP.md)

---

## 🔒 Security

### Implemented Security Measures
- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ CORS protection
- ✅ XSS prevention
- ✅ SQL injection protection (PDO prepared statements)
- ✅ CSRF token validation
- ✅ Role-based access control
- ✅ Secure session management
- ✅ Input validation and sanitization

---

## 📱 Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🚀 Deployment

### Production Build

```bash
# Build frontend
npm run build

# The dist/ folder contains production-ready files
```

### Deployment Options

1. **Traditional Hosting** (Apache/Nginx)
   - Upload `dist/` contents to web root
   - Configure `.htaccess` for React Router
   - Set up backend on same or separate server

2. **Cloud Platforms**
   - **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
   - **Backend**: AWS EC2, DigitalOcean, Heroku
   - **Database**: AWS RDS, DigitalOcean Managed Database

3. **Docker** (recommended)
   - Containerize frontend and backend
   - Use Docker Compose for orchestration

For detailed deployment instructions, see [INSTALLATION.md](./INSTALLATION.md)

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

- **Development Team** - Full-stack development
- **Design Team** - UI/UX design
- **QA Team** - Testing and quality assurance

---

## 📞 Support

Need help? We're here for you!

- 📧 **Email**: support@styleup.com
- 📱 **Phone**: +1-234-567-8900
- 💬 **Discord**: [Join our community](https://discord.gg/styleup)
- 📚 **Documentation**: [Read the docs](./INSTALLATION.md)

---

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - The UI library
- [Tailwind CSS](https://tailwindcss.com/) - The CSS framework
- [Radix UI](https://www.radix-ui.com/) - Accessible components
- [Lucide](https://lucide.dev/) - Beautiful icons
- [Unsplash](https://unsplash.com/) - Stock photos

---

## 📊 Stats

![GitHub repo size](https://img.shields.io/github/repo-size/yourusername/style-up)
![GitHub stars](https://img.shields.io/github/stars/yourusername/style-up?style=social)
![GitHub forks](https://img.shields.io/github/forks/yourusername/style-up?style=social)

---

<div align="center">

**Made with ❤️ by the Style Up Team**

[Website](https://styleup.com) • [Blog](https://blog.styleup.com) • [Twitter](https://twitter.com/styleup)

</div>

---

*Last Updated: January 27, 2026 • Version 1.0.0*
