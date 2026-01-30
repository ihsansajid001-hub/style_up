import { useState, useEffect } from 'react';
import { Menu, X, Search, ShoppingCart, ChevronDown, User, Moon, Sun } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useCart } from '../lib/cart-context';
import { useTheme } from '../lib/theme-context';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchOverlay } from './SearchOverlay';
import { NotificationButton } from './NotificationButton';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { user, isAuthenticated, signOut } = useAuth();
  const { itemCount } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [homeDropdownOpen, setHomeDropdownOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopCategories, setShopCategories] = useState<Array<{ name: string; slug: string; path: string }>>([]);

  // Check if user is a supplier
  const isSupplier = user?.accountType === 'supplier';

  // Load categories from database
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
      const response = await fetch(`${apiUrl}/categories/get-all.php`);
      const data = await response.json();
      
      if (data.success && data.data && data.data.length > 0) {
        // Convert database categories to navigation format
        const navCategories = data.data.map((cat: any) => ({
          name: cat.name,
          slug: cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-'),
          path: `shop/${cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}`
        }));
        setShopCategories(navCategories);
      } else {
        // Fallback to default categories
        setShopCategories([
          { name: 'Decorations', slug: 'decorations', path: 'shop/decorations' },
          { name: 'Furniture', slug: 'furniture', path: 'shop/furniture' },
          { name: 'Fashion', slug: 'fashion', path: 'shop/fashion' },
          { name: 'Accessories', slug: 'accessories', path: 'shop/accessories' },
          { name: 'Paintings', slug: 'paintings', path: 'shop/paintings' },
        ]);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
      // Fallback to default categories
      setShopCategories([
        { name: 'Decorations', slug: 'decorations', path: 'shop/decorations' },
        { name: 'Furniture', slug: 'furniture', path: 'shop/furniture' },
        { name: 'Fashion', slug: 'fashion', path: 'shop/fashion' },
        { name: 'Accessories', slug: 'accessories', path: 'shop/accessories' },
        { name: 'Paintings', slug: 'paintings', path: 'shop/paintings' },
      ]);
    }
  };

  const menuItems = [
    { name: 'Home', path: 'home', hasDropdown: false },
    { name: 'New Arrival', path: 'new-arrival', hasDropdown: false },
    { name: 'Shop', path: 'shop', hasDropdown: true, dropdownType: 'shop' },
    { name: 'About', path: 'about', hasDropdown: false },
    { name: 'Contact', path: 'contact', hasDropdown: false },
  ];

  const handleNavigation = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setHomeDropdownOpen(false);
    setShopDropdownOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-background border-b border-border/30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 md:h-20 gap-2 sm:gap-4">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="cursor-pointer flex-shrink-0 min-w-fit"
            onClick={() => {
              handleNavigation('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="text-xl sm:text-2xl text-foreground tracking-tight whitespace-nowrap" style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600 }}>Style Up</span>
          </motion.div>

          {/* Desktop Menu - Centered */}
          <div className="hidden lg:flex items-center justify-center flex-1 mx-8 xl:mx-16">
            <div className="flex items-center space-x-6 xl:space-x-10 2xl:space-x-12">
              {menuItems.map((item) => (
                <div key={item.path} className="relative">
                  {item.hasDropdown ? (
                    <div
                      className="relative"
                      onMouseEnter={() => item.dropdownType === 'home' ? setHomeDropdownOpen(true) : setShopDropdownOpen(true)}
                      onMouseLeave={() => item.dropdownType === 'home' ? setHomeDropdownOpen(false) : setShopDropdownOpen(false)}
                    >
                      <button
                        onClick={() => handleNavigation(item.path)}
                        className={`flex items-center space-x-1 transition-colors ${
                          currentPage === item.path || currentPage.startsWith(item.path)
                            ? 'text-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <span>{item.name}</span>
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      {/* Home Dropdown Menu */}
                      {item.dropdownType === 'home' && (
                        <AnimatePresence>
                          {homeDropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.2 }}
                              className="absolute top-full left-0 mt-2 w-48 bg-background border border-border rounded-lg shadow-lg py-2"
                            >
                              <button
                                onClick={() => handleNavigation('home')}
                                className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                              >
                                Home
                              </button>
                              <button
                                onClick={() => handleNavigation('exhibition')}
                                className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                              >
                                Exhibition Hero
                              </button>
                              <button
                                onClick={() => handleNavigation('about')}
                                className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                              >
                                About Us
                              </button>
                              <button
                                onClick={() => handleNavigation('contact')}
                                className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                              >
                                Contact
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}

                      {/* Shop Dropdown Menu */}
                      {item.dropdownType === 'shop' && (
                        <AnimatePresence>
                          {shopDropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              transition={{ duration: 0.2 }}
                              className="absolute top-full left-0 mt-2 w-48 bg-background border border-border rounded-lg shadow-lg py-2"
                            >
                              {shopCategories.map((category) => (
                                <button
                                  key={category.path}
                                  onClick={() => handleNavigation(category.path)}
                                  className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                                >
                                  {category.name}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleNavigation(item.path)}
                      className={`transition-colors group relative inline-block ${
                        currentPage === item.path
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {item.name}
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-1 flex-shrink-0">
            {/* Search Icon */}
            <motion.button
              onClick={() => setSearchOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden lg:block p-2 hover:bg-secondary/50 rounded-full transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5 text-muted-foreground" />
            </motion.button>

            {/* Notification Bell - Only shown when user is logged in */}
            <div className="hidden lg:block">
              <NotificationButton />
            </div>

            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              className="hidden lg:block p-2 hover:bg-secondary/50 rounded-full transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Moon className="w-5 h-5 text-muted-foreground" />
              )}
            </motion.button>

            {/* Shopping Cart Icon */}
            <motion.button
              onClick={() => handleNavigation('cart')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="hidden lg:block relative p-2 hover:bg-secondary/50 rounded-full transition-colors"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="w-5 h-5 text-muted-foreground" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full -mt-1 -mr-1">
                  {itemCount}
                </span>
              )}
            </motion.button>

            {/* User Icon/Dropdown */}
            <div className="hidden lg:block relative">
              <motion.button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="p-2 hover:bg-secondary/50 rounded-full transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="User menu"
              >
                {isAuthenticated && user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-muted-foreground" />
                )}
              </motion.button>

              {/* User Dropdown */}
              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    onMouseLeave={() => setUserDropdownOpen(false)}
                    className="absolute top-full right-0 mt-2 w-56 bg-background border border-border rounded-lg shadow-lg py-2"
                  >
                    {isAuthenticated ? (
                      <>
                        <button 
                          onClick={() => {
                            handleNavigation('profile');
                            setUserDropdownOpen(false);
                          }}
                          className="w-full px-4 py-3 border-b border-border hover:bg-secondary/50 transition-colors flex items-center space-x-3"
                        >
                          {user?.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                              <User className="w-5 h-5 text-primary" />
                            </div>
                          )}
                          <div className="flex-1 text-left">
                            <p className="text-sm text-foreground font-medium truncate">{user?.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            handleNavigation('profile');
                            setUserDropdownOpen(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          My Profile
                        </button>
                        <button
                          onClick={() => {
                            handleNavigation('order-history');
                            setUserDropdownOpen(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          Order History
                        </button>
                        <div className="border-t border-border my-1"></div>
                        <button
                          onClick={() => {
                            signOut();
                            setUserDropdownOpen(false);
                            handleNavigation('home');
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-destructive hover:bg-secondary transition-colors"
                        >
                          Sign Out
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            handleNavigation('login');
                            setUserDropdownOpen(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          Sign In
                        </button>
                        <button
                          onClick={() => {
                            handleNavigation('register');
                            setUserDropdownOpen(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          Register
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-foreground" />
              ) : (
                <Menu className="w-6 h-6 text-foreground" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden border-t border-border bg-background"
          >
            <div className="px-4 py-6 space-y-4">
              {menuItems.map((item, index) => (
                <div key={item.path}>
                  <motion.button
                    onClick={() => handleNavigation(item.path)}
                    className={`block w-full text-left px-4 py-3 rounded-lg transition-colors ${
                      currentPage === item.path
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-secondary text-foreground'
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    {item.name}
                  </motion.button>

                  {/* Shop Categories in Mobile */}
                  {item.dropdownType === 'shop' && (
                    <div className="ml-4 mt-2 space-y-2">
                      {shopCategories.map((category) => (
                        <button
                          key={category.path}
                          onClick={() => handleNavigation(category.path)}
                          className="block w-full text-left px-4 py-2 text-sm rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Search Overlay */}
      <SearchOverlay 
        isOpen={searchOpen} 
        onClose={() => setSearchOpen(false)} 
        onNavigate={onNavigate}
      />
    </nav>
  );
}