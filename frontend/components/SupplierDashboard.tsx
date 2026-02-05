import { getProducts, saveProducts, getOrders, getSuppliers, syncSupplierStats, type Product, type Order, type Supplier } from '../lib/data-store';
import { getSupplierProducts, createSupplierProduct, updateSupplierProduct } from '../lib/supplier-api-service';
import { productSyncService } from '../lib/product-sync-service';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SafeImage } from './SafeImage';
import { 
  Package, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  LayoutDashboard,
  LogOut,
  Store,
  BarChart3,
  Bell,
  AlertCircle,
  CheckCircle,
  XCircle,
  Truck,
  Image as ImageIcon
} from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { toast } from 'sonner';
import { AddProductModal } from './AddProductModal';
import { SupplierOrderManagement } from './supplier/SupplierOrderManagement';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart as ReBarChart, Bar, Legend } from 'recharts';

interface SupplierDashboardProps {
  onNavigate: (page: string) => void;
}

interface Notification {
  id: string;
  type: 'order' | 'product' | 'review' | 'alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  data?: any;
}

export function SupplierDashboard({ onNavigate }: SupplierDashboardProps) {
  const { user, signOut, updatePassword } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'analytics'>('overview');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  // Check approval status periodically
  useEffect(() => {
    const checkApprovalStatus = async () => {
      if (user?.approvalStatus === 'PENDING') {
        try {
          const response = await fetch('http://localhost/styleup-api/api/auth/me.php', {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          const data = await response.json();
          if (data.success && data.data.approvalStatus === 'APPROVED') {
            // Refresh the page to update user data
            window.location.reload();
          }
        } catch (error) {
          console.error('Failed to check approval status:', error);
        }
      }
    };

    // Check every 5 seconds if pending
    const interval = setInterval(checkApprovalStatus, 5000);
    return () => clearInterval(interval);
  }, [user?.approvalStatus]);

  // Load products and orders
  useEffect(() => {
    loadData();
    loadNotifications();
    
    // Subscribe to product sync events
    const unsubscribeCreated = productSyncService.on('product-created', () => {
      console.log('🔄 Product created - refreshing supplier view');
      loadData();
    });
    
    const unsubscribeUpdated = productSyncService.on('product-updated', () => {
      console.log('🔄 Product updated - refreshing supplier view');
      loadData();
    });
    
    const unsubscribeDeleted = productSyncService.on('product-deleted', () => {
      console.log('🔄 Product deleted - refreshing supplier view');
      loadData();
    });
    
    const unsubscribeApproved = productSyncService.on('product-approved', () => {
      console.log('🔄 Product approved - refreshing supplier view');
      loadData();
      toast.success('One of your products was approved!');
    });
    
    const unsubscribeRejected = productSyncService.on('product-rejected', () => {
      console.log('🔄 Product rejected - refreshing supplier view');
      loadData();
      toast.error('One of your products was rejected');
    });
    
    // Cleanup
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeApproved();
      unsubscribeRejected();
    };
  }, [user]);

  const loadData = async () => {
    try {
      // Load products from real API
      const supplierProducts = await getSupplierProducts();
      setProducts(supplierProducts);
      
      // Load orders (keeping mock for now)
      const allOrders = getOrders();
      const supplierOrders = allOrders.filter(order => 
        order.items.some(item => {
          const product = supplierProducts.find((p: any) => p.id === item.productId);
          return product;
        })
      );
      setOrders(supplierOrders);
    } catch (error) {
      console.error('Failed to load supplier data:', error);
      toast.error('Failed to load products');
    }
  };

  const loadNotifications = () => {
    const stored = localStorage.getItem(`supplier_notifications_${user?.id}`);
    if (stored) {
      setNotifications(JSON.parse(stored));
    } else {
      // Demo notifications
      const demoNotifications: Notification[] = [
        {
          id: '1',
          type: 'order',
          title: 'New Order Received',
          message: 'Order #ORD-1001 has been placed',
          timestamp: new Date().toISOString(),
          read: false,
          data: { orderId: 'ORD-1001' }
        },
        {
          id: '2',
          type: 'product',
          title: 'Low Stock Alert',
          message: 'Product "Vintage Frame" is running low on stock',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          read: false,
          data: { productName: 'Vintage Frame' }
        },
        {
          id: '3',
          type: 'alert',
          title: 'Product Update Required',
          message: 'Update your product descriptions for better visibility',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          read: true
        }
      ];
      setNotifications(demoNotifications);
      localStorage.setItem(`supplier_notifications_${user?.id}`, JSON.stringify(demoNotifications));
    }
  };

  const saveNotifications = (notifs: Notification[]) => {
    localStorage.setItem(`supplier_notifications_${user?.id}`, JSON.stringify(notifs));
    setNotifications(notifs);
  };

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    const updated = notifications.map(n => 
      n.id === notification.id ? { ...n, read: true } : n
    );
    saveNotifications(updated);
    setSelectedNotification(notification);
    setShowNotifications(false);

    // Navigate based on notification type
    if (notification.type === 'order') {
      setActiveTab('orders');
    } else if (notification.type === 'product') {
      setActiveTab('products');
    }
  };

  const handleSignOut = () => {
    signOut();
    toast.success('Signed out successfully');
    onNavigate('home');
  };

  const handleAddProduct = (productData: any) => {
    const allProducts = getProducts();
    
    // Generate a unique numeric ID
    const maxId = allProducts.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
    const newProduct = {
      ...productData,
      id: maxId + 1,
      price: parseFloat(productData.price),
      stock: parseInt(productData.stock, 10),
      rating: 0,
      supplierId: user?.id,
      supplier: user?.name || 'Unknown Supplier',
      availableColors: productData.availableColors || [],
      availableSizes: productData.availableSizes || []
    };
    
    saveProducts([...allProducts, newProduct]);
    loadData();
    setShowAddProduct(false);
    toast.success('Product added successfully!');
  };

  const handleUpdateProduct = (productData: Product) => {
    const allProducts = getProducts();
    const updated = allProducts.map(p => 
      p.id === productData.id ? { ...productData, supplier: user?.name || 'Unknown Supplier' } : p
    );
    saveProducts(updated);
    loadData();
    setEditingProduct(null);
    toast.success('Product updated successfully!');
  };

  const handleDeleteProduct = (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    const allProducts = getProducts();
    const filtered = allProducts.filter(p => p.id !== productId);
    saveProducts(filtered);
    loadData();
    toast.success('Product deleted successfully!');
  };

  // Calculate stats from real data
  const stats = {
    totalProducts: products.length,
    activeOrders: orders.filter(o => o.status === 'processing' || o.status === 'pending').length,
    totalRevenue: orders.reduce((sum, order) => {
      // Only count revenue from this supplier's products
      const supplierItems = order.items.filter(item => {
        const product = products.find(p => p.id === item.productId);
        return product?.supplier === user?.name;
      });
      return sum + supplierItems.reduce((itemSum, item) => itemSum + item.total, 0);
    }, 0),
    totalSales: products.reduce((sum, p) => sum + (p.sales || 0), 0)
  };

  // Get supplier profile info from data-store (syncs with admin)
  const supplierProfile = getSuppliers().find(s => s.email === user?.email);

  // Calculate monthly revenue data
  const getMonthlyRevenue = () => {
    const monthlyData = Array(12).fill(0).map((_, i) => {
      const month = new Date(2025, i, 1);
      return {
        month: month.toLocaleString('default', { month: 'short' }),
        revenue: 0,
        orders: 0
      };
    });

    orders.forEach(order => {
      const orderDate = new Date(order.date);
      const monthIndex = orderDate.getMonth();
      const supplierRevenue = order.items
        .filter(item => products.find(p => p.id === item.productId))
        .reduce((sum, item) => sum + item.total, 0);
      
      if (monthlyData[monthIndex]) {
        monthlyData[monthIndex].revenue += supplierRevenue;
        monthlyData[monthIndex].orders += 1;
      }
    });

    return monthlyData;
  };

  // Calculate category sales
  const getCategorySales = () => {
    const categoryMap: { [key: string]: { sales: number, revenue: number } } = {};
    
    products.forEach(product => {
      if (!categoryMap[product.category]) {
        categoryMap[product.category] = { sales: 0, revenue: 0 };
      }
      categoryMap[product.category].sales += product.sales || 0;
      categoryMap[product.category].revenue += (product.sales || 0) * product.price;
    });

    return Object.entries(categoryMap).map(([category, data]) => ({
      category,
      ...data
    })).sort((a, b) => b.revenue - a.revenue);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const recentOrders = orders.slice(0, 5);
  const unreadNotifications = notifications.filter(n => !n.read).length;

  // Check if supplier is pending approval
  const isPending = user?.approvalStatus === 'PENDING';
  const isRejected = user?.approvalStatus === 'REJECTED';

  // If pending or rejected, show special screen
  if (isPending) {
    return (
      <div className="min-h-screen bg-secondary/20 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-card rounded-2xl shadow-xl p-8 border border-border text-center"
        >
          <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-yellow-500" />
          </div>
          <h1 
            className="text-3xl text-foreground mb-4"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Account Pending Approval
          </h1>
          <p 
            className="text-muted-foreground text-lg mb-6"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Thank you for registering as a supplier on Style Up! Your account is currently under review by our admin team.
          </p>
          <div className="bg-secondary/50 rounded-lg p-6 mb-6 text-left">
            <h3 
              className="text-lg font-semibold text-foreground mb-3"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              What happens next?
            </h3>
            <ul className="space-y-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>Our admin team will review your supplier application within 3 days</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>Once approved, you'll be able to add products and start selling</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-primary mt-1">•</span>
                <span>You'll receive a notification when your account status changes</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-red-500 mt-1">•</span>
                <span className="text-red-500">If not approved within 3 days, your account will be automatically removed</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onNavigate('home')}
              className="px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-all"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Browse Products
            </button>
            <button
              onClick={handleSignOut}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Sign Out
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className="min-h-screen bg-secondary/20 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full bg-card rounded-2xl shadow-xl p-8 border border-border text-center"
        >
          <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h1 
            className="text-3xl text-foreground mb-4"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Application Not Approved
          </h1>
          <p 
            className="text-muted-foreground text-lg mb-6"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Unfortunately, your supplier application was not approved at this time. Please contact our support team for more information.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-all"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Contact Support
            </button>
            <button
              onClick={handleSignOut}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Sign Out
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/20 flex">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <h1 
            className="text-2xl text-foreground flex items-center space-x-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Store className="w-5 h-5 text-primary-foreground" />
            </div>
            <span>Supplier</span>
          </h1>
          <p 
            className="text-sm text-muted-foreground mt-1"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {user?.name}
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'overview' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'products' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <Package className="w-5 h-5" />
            <span>Products</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'orders' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <ShoppingCart className="w-5 h-5" />
            <span>Orders</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'analytics' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <BarChart3 className="w-5 h-5" />
            <span>Analytics</span>
          </button>
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border space-y-2">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header with Notifications */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 
                className="text-3xl text-foreground mb-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                {activeTab === 'overview' && 'Dashboard Overview'}
                {activeTab === 'products' && 'Product Management'}
                {activeTab === 'orders' && 'Order Management'}
                {activeTab === 'analytics' && 'Sales Analytics'}
              </h2>
              <p 
                className="text-muted-foreground"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {activeTab === 'overview' && 'Monitor your supplier performance'}
                {activeTab === 'products' && 'Manage your product inventory'}
                {activeTab === 'orders' && 'Track orders for your products'}
                {activeTab === 'analytics' && 'View your sales analytics'}
              </p>
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-3 rounded-lg bg-card border border-border hover:bg-secondary transition-colors relative"
              >
                <Bell className="w-6 h-6 text-foreground" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto"
                  >
                    <div className="p-4 border-b border-border">
                      <h3 className="font-semibold text-foreground">Notifications</h3>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground">
                        <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No notifications</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-border">
                        {notifications.map(notification => (
                          <button
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className={`w-full p-4 text-left hover:bg-secondary/50 transition-colors ${
                              !notification.read ? 'bg-primary/5' : ''
                            }`}
                          >
                            <div className="flex items-start space-x-3">
                              <div className={`p-2 rounded-lg ${
                                notification.type === 'order' ? 'bg-blue-500/10' :
                                notification.type === 'product' ? 'bg-amber-500/10' :
                                notification.type === 'review' ? 'bg-green-500/10' :
                                'bg-red-500/10'
                              }`}>
                                {notification.type === 'order' && <ShoppingCart className="w-4 h-4 text-blue-500" />}
                                {notification.type === 'product' && <Package className="w-4 h-4 text-amber-500" />}
                                {notification.type === 'review' && <CheckCircle className="w-4 h-4 text-green-500" />}
                                {notification.type === 'alert' && <AlertCircle className="w-4 h-4 text-red-500" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-foreground text-sm">{notification.title}</p>
                                <p className="text-xs text-muted-foreground mt-0.5 truncate">{notification.message}</p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(notification.timestamp).toLocaleString()}
                                </p>
                              </div>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    {stats.totalProducts}
                  </h3>
                  <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Total Products
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-green-500/10 rounded-lg">
                      <ShoppingCart className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                  <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    {stats.activeOrders}
                  </h3>
                  <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Active Orders
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-500/10 rounded-lg">
                      <DollarSign className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    ${stats.totalRevenue.toFixed(2)}
                  </h3>
                  <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Total Revenue
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-purple-500/10 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    {stats.totalSales}
                  </h3>
                  <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Total Sales
                  </p>
                </motion.div>
              </div>

              {/* Supplier Profile Info - Synced with Admin Dashboard */}
              {supplierProfile && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <h3 
                    className="text-xl text-foreground mb-4 flex items-center justify-between"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    <span>Your Supplier Profile</span>
                    <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                      Synced with Admin
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground mb-1">Products Supplied</p>
                      <p className="text-2xl font-semibold text-foreground">{supplierProfile.productsSupplied}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                      <p className="text-2xl font-semibold text-foreground">${supplierProfile.totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground mb-1">Rating</p>
                      <p className="text-2xl font-semibold text-foreground">{supplierProfile.rating.toFixed(1)} ⭐</p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground mb-1">Member Since</p>
                      <p className="text-lg font-semibold text-foreground">{supplierProfile.joinDate}</p>
                    </div>
                  </div>
                  <div className="mt-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <p className="text-sm text-blue-600">
                      <strong>Info:</strong> These stats are automatically synced with the admin dashboard and update in real-time as you add products and receive orders.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Recent Orders */}
              <div className="bg-card rounded-xl p-6 border border-border">
                <h3 
                  className="text-xl text-foreground mb-4"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Recent Orders
                </h3>
                {recentOrders.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No orders yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-4 rounded-lg hover:bg-secondary/50 transition-colors border border-border">
                        <div>
                          <p className="text-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                            {order.orderNumber}
                          </p>
                          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                            {order.items.length} items • ${order.total.toFixed(2)}
                          </p>
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full border ${
                          order.status === 'delivered' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                          order.status === 'shipped' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' :
                          order.status === 'processing' ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' :
                          order.status === 'pending' ? 'bg-orange-500/10 text-orange-600 border-orange-500/20' :
                          'bg-red-500/10 text-red-600 border-red-500/20'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Supplier Approval Warning */}
              {user?.accountType === 'supplier' && user?.approvalStatus !== 'APPROVED' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4"
                >
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="text-yellow-600 font-medium mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                        Supplier Approval Pending
                      </h4>
                      <p className="text-sm text-yellow-600/80" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        You are not an official supplier yet. You cannot add new products until the admin accepts your request. 
                        Please wait for admin approval to access full supplier features.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Search and Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>
                <button 
                  onClick={() => {
                    if (user?.accountType === 'supplier' && user?.approvalStatus !== 'APPROVED') {
                      toast.error('You must be an approved supplier to add products. Please wait for admin approval.');
                      return;
                    }
                    setShowAddProduct(true);
                  }}
                  disabled={user?.accountType === 'supplier' && user?.approvalStatus !== 'APPROVED'}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    user?.accountType === 'supplier' && user?.approvalStatus !== 'APPROVED'
                      ? 'bg-gray-400 text-gray-200 cursor-not-allowed opacity-50'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  <Plus className="w-5 h-5" />
                  <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Add Product</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-secondary/50">
                      <tr>
                        <th className="text-left px-6 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          Product
                        </th>
                        <th className="text-left px-6 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          Category
                        </th>
                        <th className="text-left px-6 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          Price
                        </th>
                        <th className="text-left px-6 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          Stock
                        </th>
                        <th className="text-left px-6 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          Sales
                        </th>
                        <th className="text-right px-6 py-3 text-sm text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No products found. Add your first product!</p>
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => (
                          <tr key={product.id} className="border-t border-border hover:bg-secondary/20 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center space-x-3">
                                {product.image ? (
                                  <SafeImage src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                                ) : (
                                  <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                                    <ImageIcon className="w-6 h-6 text-muted-foreground" />
                                  </div>
                                )}
                                <span className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                  {product.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              {product.category}
                            </td>
                            <td className="px-6 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              ${typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(product.price).toFixed(2)}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <span className={`${product.stock === 0 ? 'text-red-600' : product.stock <= 5 ? 'text-orange-600' : 'text-muted-foreground'}`} style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                  {product.stock}
                                </span>
                                {product.stock === 0 && (
                                  <span className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-600 border border-red-500/20">
                                    Out of Stock
                                  </span>
                                )}
                                {product.stock > 0 && product.stock <= 5 && (
                                  <AlertCircle className="w-4 h-4 text-orange-600" />
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              {product.sales || 0}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-end space-x-2">
                                <button 
                                  onClick={() => setViewingProduct(product)}
                                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4 text-muted-foreground" />
                                </button>
                                <button 
                                  onClick={() => setEditingProduct(product)}
                                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                  title="Edit Product"
                                >
                                  <Edit className="w-4 h-4 text-muted-foreground" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <SupplierOrderManagement supplierName={user?.name || ''} />
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Monthly Revenue Chart */}
              <div className="bg-card rounded-xl p-6 border border-border">
                <h3 
                  className="text-xl text-foreground mb-4"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Monthly Revenue
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={getMonthlyRevenue()}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Sales by Category */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card rounded-xl p-6 border border-border">
                  <h3 
                    className="text-xl text-foreground mb-4"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Sales by Category
                  </h3>
                  {getCategorySales().length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No sales data available</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={250}>
                      <ReBarChart data={getCategorySales()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                      </ReBarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Top Products */}
                <div className="bg-card rounded-xl p-6 border border-border">
                  <h3 
                    className="text-xl text-foreground mb-4"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Top Products
                  </h3>
                  {products.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No products available</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {products
                        .sort((a, b) => (b.sales || 0) - (a.sales || 0))
                        .slice(0, 5)
                        .map((product, index) => (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg hover:bg-secondary/50 transition-colors"
                          >
                            <div className="flex items-center space-x-3">
                              {product.image ? (
                                <SafeImage src={product.image} alt={product.name} className="w-10 h-10 rounded object-cover" />
                              ) : (
                                <div className="w-10 h-10 rounded bg-secondary flex items-center justify-center">
                                  <Package className="w-5 h-5 text-muted-foreground" />
                                </div>
                              )}
                              <div>
                                <p className="text-sm text-foreground font-medium">{product.name}</p>
                                <p className="text-xs text-muted-foreground">{product.sales || 0} sales</p>
                              </div>
                            </div>
                            <p className="text-sm text-primary font-semibold">${((product.sales || 0) * product.price).toFixed(2)}</p>
                          </motion.div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <AddProductModal
        isOpen={showAddProduct}
        onClose={() => setShowAddProduct(false)}
        onSave={handleAddProduct}
      />

      <AddProductModal
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={handleUpdateProduct}
        existingProduct={editingProduct || undefined}
      />

      {/* View Product Modal */}
      <AnimatePresence>
        {viewingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingProduct(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card rounded-xl border border-border p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  Product Details
                </h3>
                <button
                  onClick={() => setViewingProduct(null)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {viewingProduct.image && (
                  <SafeImage src={viewingProduct.image} alt={viewingProduct.name} className="w-full h-64 object-cover rounded-lg" />
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Product Name</p>
                    <p className="text-foreground font-medium">{viewingProduct.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Category</p>
                    <p className="text-foreground font-medium">{viewingProduct.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Price</p>
                    <p className="text-foreground font-medium">${viewingProduct.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Stock</p>
                    <p className="text-foreground font-medium">{viewingProduct.stock}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Status</p>
                    <p className="text-foreground font-medium capitalize">{viewingProduct.status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
                    <p className="text-foreground font-medium">{viewingProduct.sales || 0}</p>
                  </div>
                </div>
                {viewingProduct.description && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Description</p>
                    <p className="text-foreground">{viewingProduct.description}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notification Details Modal */}
      <AnimatePresence>
        {selectedNotification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNotification(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card rounded-xl border border-border p-6 max-w-md w-full"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  {selectedNotification.title}
                </h3>
                <button
                  onClick={() => setSelectedNotification(null)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
              <p className="text-muted-foreground mb-4">{selectedNotification.message}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(selectedNotification.timestamp).toLocaleString()}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}