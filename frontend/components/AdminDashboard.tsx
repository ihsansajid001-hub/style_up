import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { 
  Users, Store, Package, ShoppingCart, DollarSign, TrendingUp, 
  LayoutDashboard, BarChart3, Settings, LogOut, Bell, Clock, 
  Activity, Trash2, ChevronRight, Moon, Sun, User, Lock
} from 'lucide-react';
import { useAdminAuth } from '../lib/admin-auth-context';
import { useTheme } from '../lib/theme-context';
import { UserManagement } from './admin/UserManagement';
import { SupplierManagement } from './admin/SupplierManagement';
import { ProductManagement } from './admin/ProductManagement';
import { OrderManagement } from './admin/OrderManagement';
import { AnalyticsDashboard } from './admin/AnalyticsDashboard';
import { ActivityLogs } from './admin/ActivityLogs';
import { TrashManagement } from './admin/TrashManagement';
import { AdminNotifications } from './admin/AdminNotifications';
import { PendingApproval } from './admin/PendingApproval';
import { CategoryManagement } from './admin/CategoryManagement';
import { API_URL } from '../lib/config';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { admin, adminSignOut, updateAdminPassword, updateAdminProfile } = useAdminAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeView, setActiveView] = useState<'overview' | 'users' | 'suppliers' | 'products' | 'orders' | 'analytics' | 'activity-logs' | 'trash' | 'notifications' | 'pending-approval' | 'categories'>('overview');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
    avatar: admin?.avatar || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Real stats from backend API
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalSuppliers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    monthlyGrowth: 0,
    pendingApprovals: 0,
    unreadNotifications: 0
  });

  const [recentCustomers, setRecentCustomers] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load real data from backend API
  useEffect(() => {
    if (activeView === 'overview') {
      loadDashboardStats();
      
      // Auto-refresh every 30 seconds for real-time updates
      const interval = setInterval(() => {
        loadDashboardStats();
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [activeView]);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      
      // Get token from admin auth context
      const adminAuth = localStorage.getItem('styleup_admin_auth');
      let token = null;
      
      if (adminAuth) {
        try {
          const parsed = JSON.parse(adminAuth);
          token = parsed.token;
        } catch (e) {
          console.error('Failed to parse admin auth:', e);
        }
      }
      
      if (!token) {
        console.error('No admin token found');
        toast.error('Authentication required. Please log in again.');
        return;
      }

      const apiUrl = `${API_URL}/admin/dashboard-stats.php`;
      console.log('Fetching dashboard stats from:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Dashboard stats response status:', response.status);
      const data = await response.json();
      console.log('Dashboard stats data:', data);

      if (data.success) {
        setStats(data.data.stats);
        setRecentCustomers(data.data.recentCustomers || []);
        setRecentOrders(data.data.recentOrders || []);
        console.log('Dashboard stats loaded successfully:', {
          customers: data.data.stats.totalCustomers,
          suppliers: data.data.stats.totalSuppliers,
          products: data.data.stats.totalProducts
        });
      } else {
        console.error('Dashboard stats API error:', data.message);
        toast.error(data.message || 'Failed to load dashboard statistics');
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      toast.error('Failed to load dashboard statistics. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    adminSignOut();
    toast.success('Admin signed out successfully');
    onNavigate('home');
  };

  const handleSaveProfile = async () => {
    // Validate passwords if changing
    if (profileData.newPassword) {
      if (profileData.newPassword !== profileData.confirmPassword) {
        toast.error('New passwords do not match');
        return;
      }
      if (!profileData.currentPassword) {
        toast.error('Please enter current password to change password');
        return;
      }
      
      // Update password
      const passwordResult = await updateAdminPassword(profileData.currentPassword, profileData.newPassword);
      if (!passwordResult.success) {
        toast.error(passwordResult.error || 'Failed to update password');
        return;
      }
      toast.success('Password updated successfully');
      setProfileData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    }

    // Update profile info
    const { name, email, avatar } = profileData;
    const profileResult = await updateAdminProfile({ name, email, avatar });
    if (!profileResult.success) {
      toast.error(profileResult.error || 'Failed to update profile');
      return;
    }

    toast.success('Profile updated successfully');
    setShowEditProfile(false);
  };

  return (
    <div className="min-h-screen bg-secondary/20 flex flex-col">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50 bg-background border-b border-border/30 backdrop-blur-sm">
        <div className="px-6">
          <div className="flex items-center justify-between h-16">
            {/* Left - Empty for balance */}
            <div className="w-32"></div>

            {/* Center - Logo */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="cursor-pointer flex-shrink-0"
              onClick={() => setActiveView('overview')}
            >
              <span className="text-xl sm:text-2xl text-foreground tracking-tight whitespace-nowrap" style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600 }}>
                Style Up <span className="text-primary text-base">Admin</span>
              </span>
            </motion.div>

            {/* Right - Admin Profile */}
            <div className="w-32 flex justify-end items-center space-x-3">
              {/* Theme Toggle */}
              <motion.button
                onClick={toggleTheme}
                className="p-2 hover:bg-secondary/50 rounded-full transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-foreground" />
                ) : (
                  <Moon className="w-5 h-5 text-foreground" />
                )}
              </motion.button>

              <div className="relative">
                <motion.button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 p-2 hover:bg-secondary/50 rounded-full transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Admin menu"
                >
                  {admin?.avatar ? (
                    <img src={admin.avatar} alt={admin.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                  )}
                </motion.button>

                {/* Admin Dropdown */}
                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      onMouseLeave={() => setProfileDropdownOpen(false)}
                      className="absolute top-full right-0 mt-2 w-64 bg-background border border-border rounded-lg shadow-lg py-2"
                    >
                      <div className="px-4 py-3 border-b border-border flex items-center space-x-3">
                        {admin?.avatar ? (
                          <img src={admin.avatar} alt={admin.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                            <Users className="w-6 h-6 text-primary" />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-sm text-foreground font-medium truncate">{admin?.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{admin?.email}</p>
                          <p className="text-xs text-primary font-semibold">Admin Account</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setShowEditProfile(true);
                          setProfileDropdownOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors flex items-center space-x-2"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Edit Profile</span>
                      </button>
                      <div className="border-t border-border my-2"></div>
                      <button
                        onClick={handleSignOut}
                        className="block w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-secondary transition-colors flex items-center space-x-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="w-64 bg-card border-r border-border flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-border">
            <h1 
              className="text-2xl text-foreground flex items-center space-x-2"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
              </div>
              <span>Admin Panel</span>
            </h1>
            <p 
              className="text-sm text-muted-foreground mt-1"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {admin?.name}
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => setActiveView('overview')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'overview' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => setActiveView('users')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'users' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Users className="w-5 h-5" />
              <span>Customers</span>
            </button>

            <button
              onClick={() => setActiveView('suppliers')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'suppliers' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Store className="w-5 h-5" />
              <span>Suppliers</span>
            </button>

            <button
              onClick={() => setActiveView('products')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'products' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Package className="w-5 h-5" />
              <span>Products</span>
            </button>

            <button
              onClick={() => setActiveView('orders')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'orders' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Orders</span>
            </button>

            <button
              onClick={() => setActiveView('analytics')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'analytics' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <BarChart3 className="w-5 h-5" />
              <span>Analytics</span>
            </button>

            <button
              onClick={() => setActiveView('activity-logs')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'activity-logs'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Activity className="w-5 h-5" />
              <span>Activity Logs</span>
            </button>

            <button
              onClick={() => setActiveView('trash')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'trash'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Trash2 className="w-5 h-5" />
              <span>Trash</span>
            </button>

            <button
              onClick={() => setActiveView('notifications')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'notifications'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Bell className="w-5 h-5" />
              <span>Notifications</span>
            </button>

            <button
              onClick={() => setActiveView('pending-approval')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'pending-approval'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Clock className="w-5 h-5" />
              <span>Pending Approval</span>
            </button>

            <button
              onClick={() => setActiveView('categories')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeView === 'categories'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Package className="w-5 h-5" />
              <span>Categories</span>
            </button>

            <button
              onClick={handleSignOut}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-8">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 
                  className="text-3xl text-foreground mb-2"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {activeView === 'overview' && 'Dashboard Overview'}
                  {activeView === 'users' && 'Customer Management'}
                  {activeView === 'suppliers' && 'Supplier Management'}
                  {activeView === 'products' && 'Product Management'}
                  {activeView === 'orders' && 'Order Management'}
                  {activeView === 'analytics' && 'Analytics & Reports'}
                  {activeView === 'activity-logs' && 'Activity Logs'}
                  {activeView === 'trash' && 'Trash Management'}
                  {activeView === 'notifications' && 'Notifications'}
                  {activeView === 'pending-approval' && 'Pending Approval'}
                  {activeView === 'categories' && 'Category Management'}
                </h2>
                <p 
                  className="text-muted-foreground"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {activeView === 'overview' && 'Monitor your e-commerce performance'}
                  {activeView === 'users' && 'Manage customer accounts'}
                  {activeView === 'suppliers' && 'Manage supplier accounts'}
                  {activeView === 'products' && 'Manage product catalog'}
                  {activeView === 'orders' && 'Track and manage orders'}
                  {activeView === 'analytics' && 'View detailed analytics and reports'}
                  {activeView === 'activity-logs' && 'View and manage activity logs'}
                  {activeView === 'trash' && 'Manage deleted items'}
                  {activeView === 'notifications' && 'Manage and view notifications'}
                  {activeView === 'pending-approval' && 'Manage pending approvals'}
                  {activeView === 'categories' && 'Manage product categories that appear in navigation'}
                </p>
              </div>
              {activeView === 'overview' && (
                <motion.button
                  onClick={loadDashboardStats}
                  disabled={loading}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Activity className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refresh Data</span>
                </motion.button>
              )}
            </div>

            {/* Overview Tab */}
            {activeView === 'overview' && (
              <div className="space-y-6">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <>
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card rounded-xl p-6 border border-border"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-blue-500/10 rounded-lg">
                            <Users className="w-6 h-6 text-blue-600" />
                          </div>
                          <span className="text-sm text-green-600 flex items-center">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +8.2%
                          </span>
                        </div>
                        <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          {stats.totalCustomers.toLocaleString()}
                        </h3>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Total Customers
                        </p>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-card rounded-xl p-6 border border-border"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-purple-500/10 rounded-lg">
                            <Store className="w-6 h-6 text-purple-600" />
                          </div>
                          <span className="text-sm text-green-600 flex items-center">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +5.4%
                          </span>
                        </div>
                        <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          {stats.totalSuppliers}
                        </h3>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Active Suppliers
                        </p>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-card rounded-xl p-6 border border-border"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-primary/10 rounded-lg">
                            <Package className="w-6 h-6 text-primary" />
                          </div>
                          <span className="text-sm text-green-600 flex items-center">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +12.8%
                          </span>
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
                        transition={{ delay: 0.3 }}
                        className="bg-card rounded-xl p-6 border border-border"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-green-500/10 rounded-lg">
                            <ShoppingCart className="w-6 h-6 text-green-600" />
                          </div>
                          <span className="text-sm text-green-600 flex items-center">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            +15.3%
                          </span>
                        </div>
                        <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          {stats.totalOrders.toLocaleString()}
                        </h3>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Total Orders
                        </p>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-card rounded-xl p-6 border border-border"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-amber-500/10 rounded-lg">
                            <DollarSign className="w-6 h-6 text-amber-600" />
                          </div>
                          <span className={`text-sm flex items-center ${stats.monthlyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            <TrendingUp className="w-4 h-4 mr-1" />
                            {stats.monthlyGrowth >= 0 ? '+' : ''}{stats.monthlyGrowth}%
                          </span>
                        </div>
                        <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h3>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Total Revenue
                        </p>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-card rounded-xl p-6 border border-border"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="p-3 bg-emerald-500/10 rounded-lg">
                            <TrendingUp className="w-6 h-6 text-emerald-600" />
                          </div>
                        </div>
                        <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                          {stats.monthlyGrowth >= 0 ? '+' : ''}{stats.monthlyGrowth}%
                        </h3>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Monthly Growth
                        </p>
                      </motion.div>
                    </div>
                  </>
                )}

                {/* Recent Activity */}
                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Recent Customers */}
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <div className="flex items-center justify-between mb-4">
                      <h3 
                        className="text-xl text-foreground"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Recent Customers
                      </h3>
                      <button
                        onClick={() => setActiveView('users')}
                        className="text-sm text-primary hover:text-primary/80 flex items-center"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        View all
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {recentCustomers.length > 0 ? (
                        recentCustomers.map((user) => (
                          <div key={user.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                            <div>
                              <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                {user.name}
                              </p>
                              <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                {user.email}
                              </p>
                            </div>
                            <span className={`text-xs px-3 py-1 rounded-full ${
                              user.accountType === 'supplier' 
                                ? 'bg-purple-500/10 text-purple-600' 
                                : 'bg-blue-500/10 text-blue-600'
                            }`}>
                              {user.accountType}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-muted-foreground py-4">No customers yet</p>
                      )}
                    </div>
                  </div>

                  {/* Recent Orders */}
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <div className="flex items-center justify-between mb-4">
                      <h3 
                        className="text-xl text-foreground"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Recent Orders
                      </h3>
                      <button
                        onClick={() => setActiveView('orders')}
                        className="text-sm text-primary hover:text-primary/80 flex items-center"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        View all
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {recentOrders.length > 0 ? (
                        recentOrders.map((order) => (
                          <div key={order.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                            <div>
                              <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                {order.order_number || order.id}
                              </p>
                              <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                {order.customer} • ${order.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                            </div>
                            <span className={`text-xs px-3 py-1 rounded-full ${
                              order.status === 'delivered' || order.status === 'completed'
                                ? 'bg-green-500/10 text-green-600'
                                : order.status === 'pending'
                                ? 'bg-yellow-500/10 text-yellow-600'
                                : order.status === 'cancelled'
                                ? 'bg-red-500/10 text-red-600'
                                : 'bg-blue-500/10 text-blue-600'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-muted-foreground py-4">No orders yet</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Customers Tab */}
            {activeView === 'users' && (
              <UserManagement />
            )}

            {/* Suppliers Tab */}
            {activeView === 'suppliers' && (
              <SupplierManagement />
            )}

            {/* Products Tab */}
            {activeView === 'products' && (
              <ProductManagement />
            )}

            {/* Orders Tab */}
            {activeView === 'orders' && (
              <OrderManagement />
            )}

            {/* Analytics Tab */}
            {activeView === 'analytics' && (
              <AnalyticsDashboard />
            )}

            {/* Logs Tab */}
            {activeView === 'activity-logs' && (
              <ActivityLogs />
            )}

            {/* Trash Tab */}
            {activeView === 'trash' && (
              <TrashManagement />
            )}

            {/* Notifications Tab */}
            {activeView === 'notifications' && (
              <AdminNotifications />
            )}

            {/* Pending Approval Tab */}
            {activeView === 'pending-approval' && (
              <PendingApproval />
            )}

            {/* Categories Tab */}
            {activeView === 'categories' && (
              <CategoryManagement />
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-xl border border-border max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="p-6 border-b border-border">
              <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                Edit Admin Profile
              </h3>
              <p className="text-sm text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Update your profile information
              </p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Profile Picture */}
              <div className="flex flex-col items-center space-y-3">
                {profileData.avatar ? (
                  <img src={profileData.avatar} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-12 h-12 text-primary" />
                  </div>
                )}
                <label className="cursor-pointer px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setProfileData({ ...profileData, avatar: reader.result as string });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  Change Picture
                </label>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Name
                </label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Email
                </label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>

              {/* Change Password Section */}
              <div className="pt-4 border-t border-border">
                <div className="flex items-center space-x-2 mb-4">
                  <Lock className="w-4 h-4 text-muted-foreground" />
                  <h4 className="text-sm text-foreground font-medium" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    Change Password
                  </h4>
                </div>

                {/* Current Password */}
                <div className="mb-3">
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={profileData.currentPassword}
                    onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                {/* New Password */}
                <div className="mb-3">
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    New Password
                  </label>
                  <input
                    type="password"
                    value={profileData.newPassword}
                    onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
                    placeholder="Enter new password"
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                {/* Confirm New Password */}
                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={profileData.confirmPassword}
                    onChange={(e) => setProfileData({ ...profileData, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border flex justify-end space-x-3">
              <button
                onClick={() => setShowEditProfile(false)}
                className="px-6 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}