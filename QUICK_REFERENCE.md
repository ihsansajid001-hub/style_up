# ⚡ Quick Reference Card

## 🚀 Quick Start Commands

```bash
# Navigate to frontend
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost/styleup-api |
| phpMyAdmin | http://localhost/phpmyadmin |
| Test Connection | http://localhost/styleup-api/test-connection.php |

---

## 🔑 Default Credentials

### Admin Account
```
Email: admin@styleup.com
Password: Admin@123
Shortcut: Shift + Ctrl + A
```

---

## 📁 Important Files

### Frontend (frontend/)
```
frontend/index.html              - Main HTML
frontend/src/main.tsx           - React entry point
frontend/tailwind.config.js     - Tailwind config
frontend/vite.config.ts         - Vite config
frontend/package.json           - Dependencies
frontend/App.tsx                - Main app component
frontend/components/            - React components
frontend/lib/                   - Utilities & contexts
```

### Backend (backend/)
```
backend/index.php                  - API router
backend/config/database.php        - DB config
backend/config/cors.php            - CORS settings
backend/api/auth/login.php         - Login endpoint
backend/api/auth/register.php      - Register endpoint
backend/database/schema.sql        - Database schema
backend/test-connection.php        - Test DB connection
```

---

## 🔧 Configuration

### Database (backend/config/database.php)
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'styleup_db');
define('DB_USER', 'root');
define('DB_PASS', '');
```

### CORS (backend/config/cors.php)
```php
header('Access-Control-Allow-Origin: http://localhost:5173');
```

---

## 🗄️ Database

### Create Database
```sql
CREATE DATABASE styleup_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Import Schema
```bash
mysql -u root -p styleup_db < backend/database/schema.sql
```

### Tables Created
- users
- suppliers
- categories
- products
- orders
- order_items
- reviews
- wishlist
- activity_logs
- notifications

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| npm not found | Install Node.js from nodejs.org |
| Port 5173 in use | Run: `npm run dev -- --port 3000` |
| DB connection failed | Check MySQL is running in XAMPP |
| 404 on API calls | Verify backend files in htdocs/styleup-api |
| CORS error | Update CORS origin in backend/config/cors.php |

---

## 📦 Project Structure

```
style-up/
├── frontend/           # React + TypeScript Frontend
│   ├── components/    # React components
│   ├── lib/          # Utilities & contexts
│   ├── styles/       # CSS styles
│   ├── src/          # Entry point
│   ├── index.html    # HTML template
│   ├── package.json  # Dependencies
│   └── vite.config.ts # Vite config
│
├── backend/           # PHP + MySQL Backend
│   ├── api/          # API endpoints
│   ├── config/       # Configuration
│   ├── includes/     # Helper classes
│   ├── database/     # SQL schema
│   └── uploads/      # File uploads
│
└── [docs]/           # Documentation files
```

---

## 🔌 API Endpoints

### Authentication
```
POST /api/auth/register    - Register user
POST /api/auth/login       - Login user
POST /api/auth/logout      - Logout user
POST /api/auth/verify-token - Verify JWT token
```

---

## 🛠️ Development Tools

### Check Versions
```bash
node --version
npm --version
php --version
mysql --version
```

### Clear Cache
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Check Logs
```bash
# PHP errors (XAMPP)
C:\xampp\apache\logs\error.log

# MySQL errors (XAMPP)
C:\xampp\mysql\data\*.err
```

---

## 📚 Documentation Files

| File | Description |
|------|-------------|
| START_HERE.md | Quick start guide |
| SETUP_GUIDE.md | Complete setup instructions |
| INSTALLATION.md | Detailed installation |
| BACKEND_SETUP.md | Backend API details |
| DATABASE_SETUP.md | Database schema |
| backend/README.md | Backend API reference |

---

## 🎯 Testing Checklist

- [ ] Node.js installed
- [ ] npm install completed
- [ ] XAMPP Apache running
- [ ] XAMPP MySQL running
- [ ] Database created
- [ ] Schema imported
- [ ] Backend test passes
- [ ] Frontend starts
- [ ] Can register user
- [ ] Can login
- [ ] Admin access works

---

## 💡 Pro Tips

1. **Use XAMPP Control Panel** to start/stop services
2. **Check phpMyAdmin** to view database tables
3. **Use browser DevTools** to debug frontend
4. **Check PHP error logs** for backend issues
5. **Press Shift + Ctrl + A** for quick admin access

---

## 🆘 Need Help?

1. Check **START_HERE.md** for quick start
2. Read **SETUP_GUIDE.md** for detailed steps
3. Review **backend/README.md** for API docs
4. Check error logs for specific issues

---

**Keep this file handy for quick reference! 📌**
