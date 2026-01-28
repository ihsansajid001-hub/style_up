# Style Up - Frontend

Modern React + TypeScript e-commerce frontend built with Vite and Tailwind CSS.

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0.0 or higher
- npm 9.0.0 or higher

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at: **http://localhost:5173**

## 📦 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run format       # Format code with Prettier
```

## 🛠️ Tech Stack

- **React 18.3** - UI library
- **TypeScript 5.7** - Type-safe JavaScript
- **Vite 6.0** - Build tool and dev server
- **Tailwind CSS 4.0** - Utility-first CSS
- **Motion (Framer Motion)** - Animations
- **Lucide React** - Icons
- **Radix UI** - Accessible components
- **Recharts** - Charts and analytics
- **Sonner** - Toast notifications

## 📁 Project Structure

```
frontend/
├── components/          # React components
│   ├── admin/          # Admin dashboard
│   ├── supplier/       # Supplier dashboard
│   └── ui/             # Reusable UI components
├── lib/                # Utilities and contexts
│   ├── auth-context.tsx
│   ├── cart-context.tsx
│   ├── wishlist-context.tsx
│   └── data-store.ts
├── styles/             # Global styles
│   └── globals.css
├── src/
│   └── main.tsx        # Entry point
├── App.tsx             # Main app component
├── index.html          # HTML template
├── package.json        # Dependencies
├── vite.config.ts      # Vite configuration
├── tailwind.config.js  # Tailwind configuration
└── tsconfig.json       # TypeScript configuration
```

## 🔌 Backend Connection

The frontend connects to the PHP backend API. Update the API URL in your environment:

```typescript
// lib/api-service.ts
const API_BASE_URL = 'http://localhost/styleup-api';
```

## 🎨 Design System

### Colors
- Primary: `#8B7355` (Light Brown)
- Background: `#FFFFFF` (White)
- Secondary: `#F5F1ED` (Light Cream)

### Typography
- Headings: Playfair Display
- Body: Cormorant Garamond

### Responsive Breakpoints
- xs: 475px
- sm: 640px
- md: 768px
- lg: 1024px
- xl: 1280px
- 2xl: 1536px

## 🔑 Default Credentials

### Admin Access
```
Email: admin@styleup.com
Password: Admin@123
Shortcut: Shift + Ctrl + A
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
npm run dev -- --port 3000
```

### Clear Cache
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
```bash
npm run type-check  # Check TypeScript errors
npm run lint        # Check ESLint errors
```

## 📚 Documentation

- [Main README](../README.md) - Project overview
- [Setup Guide](../SETUP_GUIDE.md) - Complete setup instructions
- [Backend README](../backend/README.md) - Backend API documentation

## 🚀 Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Output will be in dist/ folder
```

## 🌐 Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
VITE_APP_NAME="Style Up"
VITE_APP_URL=http://localhost:5173
VITE_API_URL=http://localhost/styleup-api
```

## 📦 Key Dependencies

### UI & Styling
- `tailwindcss` - Utility-first CSS
- `motion` - Animations
- `lucide-react` - Icons
- `@radix-ui/*` - Accessible components

### State Management
- React Context API
- Custom hooks

### Forms & Validation
- `react-hook-form` - Form management
- Custom validators

### Charts & Analytics
- `recharts` - Data visualization

## 🎯 Features

- ✅ User authentication
- ✅ Product browsing & search
- ✅ Shopping cart
- ✅ Wishlist
- ✅ Checkout process
- ✅ Order tracking
- ✅ User profile
- ✅ Admin dashboard
- ✅ Supplier dashboard
- ✅ Product reviews
- ✅ Real-time notifications

## 🔒 Security

- JWT token authentication
- Secure password handling
- XSS protection
- CSRF protection
- Input validation

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

---

**Happy Coding! 🚀**
