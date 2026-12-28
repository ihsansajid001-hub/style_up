import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, LogOut, ShoppingBag, Package, Heart, LayoutDashboard, Settings, CreditCard, MapPinned } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useWishlist } from '../lib/wishlist-context';
import { toast } from 'sonner';
import { SavedPaymentMethodsPage } from './SavedPaymentMethodsPage';
import { SavedAddressesPage } from './SavedAddressesPage';

interface UserProfilePageProps {
  onNavigate: (page: string) => void;
}

export function UserProfilePage({ onNavigate }: UserProfilePageProps) {
  const { user, updateProfile, signOut, isAuthenticated } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'orders' | 'wishlist' | 'payment-methods' | 'addresses'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    country: user?.country || '',
    zipCode: user?.zipCode || ''
  });

  // Redirect to home if not authenticated (after logout)
  if (!isAuthenticated || !user) {
    onNavigate('home');
    return null;
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSaveProfile = async () => {
    const result = await updateProfile(profileData);
    if (!result.success) {
      toast.error(result.error || 'Failed to update profile');
      return;
    }
    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  const handleSignOut = () => {
    try {
      toast.success('Signed out successfully');
      signOut(); // This will clear user state
      // The component will automatically redirect to login due to the auth check
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Failed to sign out');
    }
  };

  // Stats
  const stats = {
    totalOrders: 0,
    pendingOrders: 0,
    wishlistItems: wishlistItems.length,
    rewardPoints: 0
  };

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
              <User className="w-5 h-5 text-primary-foreground" />
            </div>
            <span>My Account</span>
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
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'profile' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <User className="w-5 h-5" />
            <span>Profile</span>
          </button>

          <button
            onClick={() => onNavigate('order-history')}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <Package className="w-5 h-5" />
            <span>Orders</span>
          </button>

          <button
            onClick={() => onNavigate('wishlist')}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <Heart className="w-5 h-5" />
            <span>My Wishlist</span>
          </button>

          <button
            onClick={() => setActiveTab('payment-methods')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'payment-methods' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <CreditCard className="w-5 h-5" />
            <span>Saved Payment</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              activeTab === 'addresses' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <MapPinned className="w-5 h-5" />
            <span>Saved Addresses</span>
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
          {/* Header - Only show for overview and profile tabs */}
          {(activeTab === 'overview' || activeTab === 'profile') && (
            <div className="mb-8">
              <h2 
                className="text-3xl text-foreground mb-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                {activeTab === 'overview' && 'Dashboard Overview'}
                {activeTab === 'profile' && 'My Profile'}
              </h2>
              <p 
                className="text-muted-foreground"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {activeTab === 'overview' && 'Welcome back! Here\'s your account overview'}
                {activeTab === 'profile' && 'Manage your personal information'}
              </p>
            </div>
          )}

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card rounded-2xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                  <h3 
                    className="text-2xl font-bold text-foreground mb-1"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {stats.totalOrders}
                  </h3>
                  <p 
                    className="text-sm text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Total Orders
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-card rounded-2xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                    </div>
                  </div>
                  <h3 
                    className="text-2xl font-bold text-foreground mb-1"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {stats.pendingOrders}
                  </h3>
                  <p 
                    className="text-sm text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Pending Orders
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-card rounded-2xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/30 rounded-lg flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                    </div>
                  </div>
                  <h3 
                    className="text-2xl font-bold text-foreground mb-1"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {stats.wishlistItems}
                  </h3>
                  <p 
                    className="text-sm text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Products Available
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-card rounded-2xl p-6 border border-border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                      <Settings className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                  <h3 
                    className="text-2xl font-bold text-foreground mb-1"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {stats.rewardPoints}
                  </h3>
                  <p 
                    className="text-sm text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Reward Points
                  </p>
                </motion.div>
              </div>

              {/* Quick Actions */}
              <div className="bg-card rounded-2xl p-6 border border-border">
                <h3 
                  className="text-xl font-semibold text-foreground mb-4"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Quick Actions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => onNavigate('shop')}
                    className="flex items-center space-x-3 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <ShoppingBag className="w-5 h-5 text-primary" />
                    <span 
                      className="text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Continue Shopping
                    </span>
                  </button>

                  <button
                    onClick={() => onNavigate('order-history')}
                    className="flex items-center space-x-3 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <Package className="w-5 h-5 text-primary" />
                    <span 
                      className="text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      View Orders
                    </span>
                  </button>

                  <button
                    onClick={() => onNavigate('wishlist')}
                    className="flex items-center space-x-3 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <Heart className="w-5 h-5 text-primary" />
                    <span 
                      className="text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      My Wishlist
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl p-6 border border-border">
                <div className="flex items-center justify-between mb-6">
                  <h3 
                    className="text-xl font-semibold text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Personal Information
                  </h3>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSaveProfile}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="text"
                        name="name"
                        value={profileData.name}
                        onChange={handleProfileChange}
                        disabled={!isEditing}
                        className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground disabled:opacity-50"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleProfileChange}
                        disabled={!isEditing}
                        className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground disabled:opacity-50"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="tel"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleProfileChange}
                        disabled={!isEditing}
                        className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground disabled:opacity-50"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="text"
                        name="address"
                        value={profileData.address}
                        onChange={handleProfileChange}
                        disabled={!isEditing}
                        className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground disabled:opacity-50"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Payment Methods Tab */}
          {activeTab === 'payment-methods' && (
            <SavedPaymentMethodsPage />
          )}

          {/* Addresses Tab */}
          {activeTab === 'addresses' && (
            <SavedAddressesPage />
          )}
        </div>
      </div>
    </div>
  );
}
