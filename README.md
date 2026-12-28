# 🛍️ StyleUp - E-commerce Platform

A modern, full-stack e-commerce platform built with React, TypeScript, PHP, and MySQL. Features include multi-vendor support, admin dashboard, real-time notifications, and comprehensive order management.

## ✨ Features

### 👥 User Roles
- **Customers**: Browse products, place orders, track shipments, manage wishlist
- **Suppliers**: Add products, manage inventory, process orders, view analytics
- **Admins**: Approve suppliers/products, manage users, view system analytics

### 🛒 Core Features
- **Product Management**: CRUD operations, image uploads, categories, approval workflow
- **Order System**: Real-time order tracking, status updates, comments/reasons
- **Notifications**: Real-time notifications for orders, approvals, status changes
- **Wishlist**: Save favorite products for later
- **Reviews & Ratings**: Customer feedback system
- **Search & Filter**: Advanced product search and filtering
- **Responsive Design**: Mobile-friendly interface

### 🔐 Security
- JWT authentication
- Role-based access control
- Password hashing (bcrypt)
- CORS protection
- SQL injection prevention
- XSS protection

## 🚀 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **Lucide Icons** for UI icons
- **Sonner** for toast notifications

### Backend
- **PHP 8+** with OOP
- **MySQL 8+** database
- **JWT** for authentication
- **RESTful API** architecture

### Development Tools
- **Git** for version control
- **XAMPP** for local development
- **npm** for package management

## 📋 Prerequisites

- Node.js 18+ and npm
- PHP 8.0+
- MySQL 8.0+
- XAMPP (or similar LAMP/WAMP stack)
- Git

## 🔧 Installation

### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/styleup.git
cd styleup
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your settings
npm run dev
```

### 3. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
```

### 4. Database Setup
1. Create database: `style_up_db`
2. Import schema:
```bash
mysql -u root -p style_up_db < backend/database/erd-schema.sql
```
3. Add the newer columns the API needs (also run this on an existing database; it keeps your data and is safe to repeat):
```bash
mysql -u root -p style_up_db < backend/database/upgrade.sql
```
4. Import sample data (optional):
```bash
mysql -u root -p style_up_db < backend/database/realistic-sample-data.sql
```

### 5. Configure XAMPP
1. Copy backend to XAMPP:
```bash
cp -r backend C:/xampp/htdocs/styleup/backend
```
   Copy it again after every backend change.
2. Start Apache and MySQL in XAMPP
3. Access: `http://localhost/styleup/backend`

## 🎯 Quick Start

### Run Frontend
```bash
cd frontend
npm run dev
```
Access at: `http://localhost:5173`

### Test Accounts
```
Admin:
Email: admin@styleup.com
Password: admin123

Supplier:
Email: supplier@styleup.com
Password: supplier123

Customer:
Email: customer@styleup.com
Password: customer123
```

## 📁 Project Structure

```
styleup/
├── frontend/                 # React frontend
│   ├── components/          # React components
│   │   ├── admin/          # Admin dashboard components
│   │   ├── supplier/       # Supplier dashboard components
│   │   └── ui/             # Reusable UI components
│   ├── lib/                # Utilities and services
│   ├── styles/             # Global styles
│   └── package.json
│
├── backend/                 # PHP backend
│   ├── api/                # API endpoints
│   │   ├── admin/         # Admin endpoints
│   │   ├── auth/          # Authentication
│   │   ├── orders/        # Order management
│   │   ├── products/      # Product management
│   │   └── supplier/      # Supplier endpoints
│   ├── config/            # Configuration files
│   ├── database/          # SQL schemas and migrations
│   ├── includes/          # PHP classes
│   └── uploads/           # User uploads
│
├── guidelines/            # Development guidelines
├── .gitignore            # Git ignore rules
├── README.md             # This file
└── package.json          # Root package file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login.php` - User login
- `POST /api/auth/register.php` - User registration
- `POST /api/auth/logout.php` - User logout
- `GET /api/auth/verify-token.php` - Verify JWT token

### Products
- `GET /api/products/get-all.php` - Get all products
- `GET /api/products/get-by-id.php` - Get product details
- `POST /api/supplier/products/create.php` - Create product (supplier)
- `PUT /api/supplier/products/update.php` - Update product (supplier)
- `DELETE /api/supplier/products/delete.php` - Delete product (supplier)

### Orders
- `POST /api/orders/create.php` - Create order
- `GET /api/orders/get-customer-orders.php` - Get customer orders
- `GET /api/orders/get-supplier-orders.php` - Get supplier orders
- `PUT /api/orders/update-status.php` - Update order status

### Admin
- `GET /api/admin/products/get-pending.php` - Get pending products
- `POST /api/admin/products/approve.php` - Approve product
- `POST /api/admin/products/reject.php` - Reject product
- `GET /api/admin/suppliers/get-all.php` - Get all suppliers
- `PUT /api/admin/suppliers/update.php` - Update supplier

## 🎨 Features in Detail

### Product Approval Workflow
1. Supplier creates product → Status: PENDING
2. Admin reviews in "Pending Approval" tab
3. Admin approves/rejects with optional reason
4. Supplier receives notification
5. Approved products appear in shop

### Order Management
1. Customer places order
2. Supplier receives notification
3. Supplier updates status (Processing → Shipped → Delivered)
4. Customer receives notifications at each step
5. Supplier can add comments/tracking info

### Notification System
- Real-time notifications for:
  - Product approval/rejection
  - New orders
  - Order status updates
  - System announcements
- Unread count badge
- Mark as read functionality

## 🛠️ Development

### Run Development Server
```bash
# Frontend
cd frontend
npm run dev

# Backend (XAMPP)
# Start Apache and MySQL in XAMPP Control Panel
```

### Build for Production
```bash
cd frontend
npm run build
```

### Database Migrations
```bash
# Run migration
mysql -u root -p style_up_db < backend/database/migration-file.sql
```

## 📝 Environment Variables

### Frontend (.env)
```env
VITE_API_URL=http://localhost/styleup/backend/api
```

### Backend (.env)
```env
DB_HOST=localhost
DB_NAME=style_up_db
DB_USER=root
DB_PASS=
JWT_SECRET=your-secret-key-here
```

## 🧪 Testing

### Test Accounts
Use the provided test accounts to explore different user roles.

### Test Scripts
```bash
# Test admin features
backend/test-admin-features.php

# Test order system
backend/test-orders-endpoint.php

# Test supplier creation
backend/test-supplier-creation.php
```

## 📚 Documentation

- [Backend Setup Guide](BACKEND_SETUP.md)
- [Admin Features](ADMIN_FEATURES_COMPLETE.md)
- [Order System](ORDER_SYSTEM_COMPLETE.md)
- [Notification System](REAL_TIME_NOTIFICATIONS_COMPLETE.md)
- [Supplier Products Guide](SUPPLIER_PRODUCTS_GUIDE.md)
- [Push to GitHub Guide](PUSH_TO_GITHUB.md)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- React team for the amazing framework
- TailwindCSS for the utility-first CSS
- Framer Motion for smooth animations
- All contributors and testers

## 📞 Support

For support, email your-email@example.com or open an issue on GitHub.

## 🗺️ Roadmap

- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Dark mode improvements
- [ ] Product variants (size, color)
- [ ] Discount codes and promotions
- [ ] Customer reviews moderation
- [ ] Inventory management system

## 📊 Project Status

🟢 **Active Development** - Regular updates and improvements

---

Made with ❤️ by Your Name
