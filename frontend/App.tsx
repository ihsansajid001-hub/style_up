import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth-context';
import { AdminAuthProvider, useAdminAuth } from './lib/admin-auth-context';
import { CartProvider } from './lib/cart-context';
import { WishlistProvider } from './lib/wishlist-context';
import { ProductsProvider, useProducts } from './lib/products-context';
import { ReviewsProvider } from './lib/reviews-context';
import { ThemeProvider } from './lib/theme-context';
import { Navbar } from './components/Navbar';
import { SupplierNavbar } from './components/SupplierNavbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { FashionPage } from './components/FashionPage';
import { DecorationsPage } from './components/DecorationsPage';
import { ShopPage } from './components/ShopPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { LoginPage } from './components/LoginPage';
import { ForgotPasswordPage, ResetPasswordPage } from './components/PasswordResetPages';
import { RegisterPage } from './components/RegisterPage';
import { AdminLoginPage } from './components/AdminLoginPage';
import { AdminDashboard } from './components/AdminDashboard';
import { SupplierDashboard } from './components/SupplierDashboard';
import { UserProfilePage } from './components/UserProfilePage';
import { OrderHistoryPage } from './components/OrderHistoryPage';
import { OrderTrackingPage } from './components/OrderTrackingPage';
import { WishlistPage } from './components/WishlistPage';
import { ShoppingCartPage } from './components/ShoppingCartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderConfirmationPage } from './components/OrderConfirmationPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { Toaster } from './components/ui/sonner';
import { Product } from './lib/mock-data';
import { toast } from 'sonner';
import { API_URL } from './lib/config';

function AppContent() {
  const { user } = useAuth();
  const { admin } = useAdminAuth();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Array<{ slug: string }>>([]);

  const isSupplier = user?.accountType === 'supplier';
  const isAdmin = !!admin;

  // Load categories for dynamic routing
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const apiUrl = API_URL;
      const response = await fetch(`${apiUrl}/categories/get-all.php`);
      const data = await response.json();
      
      if (data.success && data.data) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const { products } = useProducts();

  // Admin shortcut: Ctrl+Shift+A
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.shiftKey && e.ctrlKey && e.key === 'A') {
        e.preventDefault();
        navigate('/admin');
        toast.info('Opening Admin Portal...');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [navigate]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const handleNavigate = (page: string, productId?: string) => {
    // Search results open a product by its id
    const product = productId && products.find(p => p.id === productId);
    if (product) {
      handleProductSelect(product);
      return;
    }

    // Handle both old page names and new routes
    const routeMap: { [key: string]: string } = {
      'home': '/',
      'new-arrival': '/new-arrival',
      'shop': '/shop',
      'shop-decorations': '/shop/decorations',
      'shop-furniture': '/shop/furniture',
      'shop-fashion': '/shop/fashion',
      'shop-accessories': '/shop/accessories',
      'shop-paintings': '/shop/paintings',
      'fashion': '/fashion',
      'decorations': '/decorations',
      'about': '/about',
      'contact': '/contact',
      'login': '/login',
      'register': '/register',
      'admin-login': '/admin',
      'admin': '/admin',
      'admin-dashboard': '/admin-dashboard',
      'supplier-dashboard': '/supplier-dashboard',
      'profile': '/profile',
      'user-profile': '/profile',
      'order-history': '/order-history',
      'order-tracking': '/order-tracking',
      'wishlist': '/wishlist',
      'cart': '/cart',
      'checkout': '/checkout',
      'product-detail': '/product-detail'
    };
    
    const route = routeMap[page] || `/${page}`;
    navigate(route);
  };

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    navigate('/product-detail');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {isAdmin && window.location.pathname.startsWith('/admin-dashboard') ? (
        <>
          <AdminDashboard onNavigate={handleNavigate} />
          <Toaster richColors position="top-right" />
        </>
      ) : (
        <>
          <Routes>
            <Route path="/login" element={null} />
            <Route path="/register" element={null} />
            <Route path="/forgot-password" element={null} />
            <Route path="/reset-password" element={null} />
            <Route path="/admin" element={null} />
            <Route path="*" element={
              isSupplier ? (
                <SupplierNavbar currentPage="" onNavigate={handleNavigate} />
              ) : (
                <Navbar currentPage="" onNavigate={handleNavigate} />
              )
            } />
          </Routes>
          
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage onNavigate={handleNavigate} onProductSelect={handleProductSelect} />} />
              <Route path="/new-arrival" element={<FashionPage onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/shop" element={<ShopPage onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/shop/decorations" element={<ShopPage initialCategory="decorations" onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/shop/furniture" element={<ShopPage initialCategory="furniture" onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/shop/fashion" element={<ShopPage initialCategory="fashion" onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/shop/accessories" element={<ShopPage initialCategory="accessories" onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/shop/paintings" element={<ShopPage initialCategory="paintings" onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              
              {/* Dynamic category routes from database */}
              {categories.map((cat) => (
                <Route 
                  key={cat.slug} 
                  path={`/shop/${cat.slug}`} 
                  element={<ShopPage initialCategory={cat.slug} onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} 
                />
              ))}
              <Route path="/fashion" element={<FashionPage onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/decorations" element={<DecorationsPage onProductSelect={handleProductSelect} onNavigate={handleNavigate} />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage onNavigate={handleNavigate} />} />
              <Route path="/register" element={<RegisterPage onNavigate={handleNavigate} />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage onNavigate={handleNavigate} />} />
              <Route path="/reset-password" element={<ResetPasswordPage onNavigate={handleNavigate} />} />
              <Route path="/admin" element={<AdminLoginPage onNavigate={handleNavigate} />} />
              <Route path="/admin-dashboard" element={isAdmin ? <AdminDashboard onNavigate={handleNavigate} /> : <Navigate to="/admin" />} />
              <Route path="/supplier-dashboard" element={isSupplier ? <SupplierDashboard onNavigate={handleNavigate} /> : <Navigate to="/login" />} />
              <Route path="/profile" element={user ? <UserProfilePage onNavigate={handleNavigate} /> : <Navigate to="/login" />} />
              <Route path="/order-history" element={user ? <OrderHistoryPage onNavigate={handleNavigate} /> : <Navigate to="/login" />} />
              <Route path="/order-tracking/:orderId?" element={<OrderTrackingWrapper onNavigate={handleNavigate} />} />
              <Route path="/wishlist" element={<WishlistPage onNavigate={handleNavigate} />} />
              <Route path="/cart" element={<ShoppingCartPage onNavigate={handleNavigate} />} />
              <Route path="/checkout" element={<CheckoutPage onNavigate={handleNavigate} />} />
              <Route path="/order-confirmation" element={<OrderConfirmationPage onNavigate={handleNavigate} />} />
              <Route path="/product-detail" element={
                selectedProduct ? (
                  <ProductDetailPage 
                    product={selectedProduct} 
                    onNavigate={handleNavigate}
                    onBack={() => navigate('/shop')}
                  />
                ) : (
                  <Navigate to="/shop" />
                )
              } />
              <Route path="/product" element={<Navigate to="/shop" replace />} />
            </Routes>
          </main>

          <Routes>
            <Route path="/login" element={null} />
            <Route path="/register" element={null} />
            <Route path="/forgot-password" element={null} />
            <Route path="/reset-password" element={null} />
            <Route path="/admin" element={null} />
            <Route path="*" element={
              !isSupplier && <Footer onNavigate={handleNavigate} />
            } />
          </Routes>
          <Toaster richColors position="top-right" />
        </>
      )}
    </div>
  );
}

function OrderTrackingWrapper({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { orderId } = useParams();
  return <OrderTrackingPage onNavigate={onNavigate} orderId={orderId} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AdminAuthProvider>
            <ProductsProvider>
              <CartProvider>
                <WishlistProvider>
                  <ReviewsProvider>
                    <AppContent />
                  </ReviewsProvider>
                </WishlistProvider>
              </CartProvider>
            </ProductsProvider>
          </AdminAuthProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}