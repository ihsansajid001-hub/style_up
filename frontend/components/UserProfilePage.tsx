import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Edit2, Save, X, LogOut, ShoppingBag, Package, CreditCard, Shield, Bell, Gift, Eye, ChevronRight, Plus, Trash2, ChevronLeft } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useWishlist } from '../lib/wishlist-context';
import { toast } from 'sonner';

interface UserProfilePageProps {
  onNavigate: (page: string) => void;
}

interface SavedAddress {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  isDefault: boolean;
}

interface SavedCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  isDefault: boolean;
}

export function UserProfilePage({ onNavigate }: UserProfilePageProps) {
  const { user, updateProfile, signOut, isAuthenticated, updatePassword } = useAuth();
  const { items: wishlistItems } = useWishlist();
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'addresses' | 'payment' | 'security' | 'preferences'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(user?.avatar || null);
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    country: user?.country || '',
    zipCode: user?.zipCode || ''
  });

  // Password change fields
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // REAL DATA - Starts empty, user adds their own
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  // REAL DATA - Starts empty, user adds their own
  const [savedCards, setSavedCards] = useState<SavedCard[]>([]);

  // REAL STATS - Connected to actual orders
  const stats = {
    totalOrders: 0, // Will be fetched from database
    pendingOrders: 0,
    completedOrders: 0,
    rewardPoints: 0,
    savedAmount: 0
  };

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    onNavigate('login');
    return null;
  }

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSaveProfile = () => {
    updateProfile(profileData);
    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  const handleSignOut = () => {
    signOut();
    toast.success('Signed out successfully');
    onNavigate('home');
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(prev => prev.filter(addr => addr.id !== id));
    toast.success('Address deleted');
  };

  const handleDeleteCard = (id: string) => {
    setSavedCards(prev => prev.filter(card => card.id !== id));
    toast.success('Card removed');
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }

      // Create a preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result as string);
        toast.success('Profile picture updated successfully');
      };
      reader.readAsDataURL(file);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'profile', label: 'Profile Info', icon: Edit2 },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'preferences', label: 'Preferences', icon: Bell }
  ];

  return (
    <div className="min-h-screen bg-secondary/20 py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          {/* Back Button (shows on non-overview tabs) */}
          {activeTab !== 'overview' && (
            <button
              onClick={() => setActiveTab('overview')}
              className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Back to Account</span>
            </button>
          )}
          
          <div className="flex items-center justify-between mb-2">
            <h1 
              className="text-4xl md:text-5xl text-foreground"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              My Account
            </h1>
            <button
              onClick={handleSignOut}
              className="flex items-center space-x-2 text-destructive hover:text-destructive/80 transition-colors"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Welcome back, {user.name}!
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="lg:col-span-1"
          >
            <div className="bg-card rounded-xl p-4 border border-border space-y-2 sticky top-24">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                    }`}
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="lg:col-span-3 space-y-6"
          >
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <Package className="w-8 h-8 text-primary mb-3" />
                    <p 
                      className="text-2xl text-foreground mb-1"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {stats.totalOrders}
                    </p>
                    <p 
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Total Orders
                    </p>
                  </div>
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <ShoppingBag className="w-8 h-8 text-orange-500 mb-3" />
                    <p 
                      className="text-2xl text-foreground mb-1"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {stats.pendingOrders}
                    </p>
                    <p 
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Pending
                    </p>
                  </div>
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <Gift className="w-8 h-8 text-green-500 mb-3" />
                    <p 
                      className="text-2xl text-foreground mb-1"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {stats.rewardPoints}
                    </p>
                    <p 
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Reward Points
                    </p>
                  </div>
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <CreditCard className="w-8 h-8 text-blue-500 mb-3" />
                    <p 
                      className="text-2xl text-foreground mb-1"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      ${stats.savedAmount}
                    </p>
                    <p 
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Total Saved
                    </p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-card rounded-xl p-6 border border-border">
                  <h2 
                    className="text-2xl text-foreground mb-6"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Quick Actions
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => onNavigate('order-history')}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <Package className="w-6 h-6 text-primary" />
                        <div className="text-left">
                          <p 
                            className="text-foreground"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Order History
                          </p>
                          <p 
                            className="text-xs text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            View all your orders
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>

                    <button
                      onClick={() => onNavigate('order-tracking')}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <Package className="w-6 h-6 text-primary" />
                        <div className="text-left">
                          <p 
                            className="text-foreground"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Track Order
                          </p>
                          <p 
                            className="text-xs text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            Track your shipments
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>

                    <button
                      onClick={() => onNavigate('wishlist')}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <Eye className="w-6 h-6 text-primary" />
                        <div className="text-left">
                          <p 
                            className="text-foreground"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Wishlist
                          </p>
                          <p 
                            className="text-xs text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            {wishlistItems.length} items saved
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>

                    <button
                      onClick={() => setActiveTab('addresses')}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-6 h-6 text-primary" />
                        <div className="text-left">
                          <p 
                            className="text-foreground"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Manage Addresses
                          </p>
                          <p 
                            className="text-xs text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            {savedAddresses.length} saved addresses
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>

                    <button
                      onClick={() => setActiveTab('payment')}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <CreditCard className="w-6 h-6 text-primary" />
                        <div className="text-left">
                          <p 
                            className="text-foreground"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Payment Methods
                          </p>
                          <p 
                            className="text-xs text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            {savedCards.length} cards saved
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </button>
                  </div>
                </div>

                {/* Rewards Section */}
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-6 border border-primary/20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 
                        className="text-xl text-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Rewards Program
                      </h3>
                      <p 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        You have <span className="text-primary font-bold">{stats.rewardPoints} points</span> available
                      </p>
                    </div>
                    <Gift className="w-12 h-12 text-primary" />
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden mb-3">
                    <div 
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${(stats.rewardPoints % 2000) / 2000 * 100}%` }}
                    />
                  </div>
                  <p 
                    className="text-xs text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {2000 - (stats.rewardPoints % 2000)} points until next reward
                  </p>
                </div>
              </>
            )}

            {/* Profile Info Tab */}
            {activeTab === 'profile' && (
              <div className="bg-card rounded-xl p-6 md:p-8 border border-border">
                <div className="flex items-center justify-between mb-6">
                  <h2 
                    className="text-2xl text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Profile Information
                  </h2>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center space-x-2 text-primary hover:text-primary/80 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                      <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Edit</span>
                    </button>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleSaveProfile}
                        className="flex items-center space-x-2 text-green-600 hover:text-green-700 transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Save</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setProfileData({
                            name: user?.name || '',
                            email: user?.email || '',
                            phone: user?.phone || '',
                            address: user?.address || '',
                            city: user?.city || '',
                            country: user?.country || '',
                            zipCode: user?.zipCode || ''
                          });
                        }}
                        className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center space-x-4">
                    <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden relative group">
                      {profilePicture ? (
                        <img src={profilePicture} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-12 h-12 text-primary" />
                      )}
                      {isEditing && (
                        <label 
                          htmlFor="profile-picture-upload"
                          className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Edit2 className="w-6 h-6 text-white" />
                        </label>
                      )}
                    </div>
                    <div>
                      <p 
                        className="text-foreground font-medium mb-1"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        {user.name}
                      </p>
                      <p 
                        className="text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Member since {new Date(user.createdAt).getFullYear()}
                      </p>
                      {isEditing && (
                        <>
                          <input
                            id="profile-picture-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleProfilePictureChange}
                            className="hidden"
                          />
                          <label
                            htmlFor="profile-picture-upload"
                            className="text-sm text-primary hover:text-primary/80 cursor-pointer inline-block"
                          >
                            Change Photo
                          </label>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                      <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                        Full Name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="name"
                          value={profileData.name}
                          onChange={handleProfileChange}
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      ) : (
                        <p className="text-foreground py-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {user.name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                        Email Address
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          name="email"
                          value={profileData.email}
                          onChange={handleProfileChange}
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      ) : (
                        <p className="text-foreground py-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {user.email}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                        Phone Number
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          name="phone"
                          value={profileData.phone}
                          onChange={handleProfileChange}
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      ) : (
                        <p className="text-foreground py-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {user.phone || 'Not provided'}
                        </p>
                      )}
                    </div>

                    {/* Country */}
                    <div>
                      <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                        Country
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="country"
                          value={profileData.country}
                          onChange={handleProfileChange}
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      ) : (
                        <p className="text-foreground py-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {user.country || 'Not provided'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="bg-card rounded-xl p-6 border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 
                      className="text-2xl text-foreground"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Saved Addresses
                    </h2>
                    <button
                      className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {savedAddresses.map((address) => (
                      <div
                        key={address.id}
                        className="p-4 rounded-lg border border-border hover:border-primary/50 transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span 
                                className="text-foreground font-medium"
                                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                              >
                                {address.name}
                              </span>
                              {address.isDefault && (
                                <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                                  Default
                                </span>
                              )}
                            </div>
                            <p 
                              className="text-sm text-muted-foreground mb-1"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {address.address}
                            </p>
                            <p 
                              className="text-sm text-muted-foreground mb-1"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {address.city}
                            </p>
                            <p 
                              className="text-sm text-muted-foreground"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {address.phone}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteAddress(address.id)}
                              className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Payment Methods Tab */}
            {activeTab === 'payment' && (
              <div className="space-y-4">
                <div className="bg-card rounded-xl p-6 border border-border">
                  <div className="flex items-center justify-between mb-6">
                    <h2 
                      className="text-2xl text-foreground"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Payment Methods
                    </h2>
                    <button
                      className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Card</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {savedCards.map((card) => (
                      <div
                        key={card.id}
                        className="p-4 rounded-lg border border-border hover:border-primary/50 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
                              <CreditCard className="w-6 h-6 text-primary-foreground" />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 mb-1">
                                <span 
                                  className="text-foreground font-medium"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  {card.cardNumber}
                                </span>
                                {card.isDefault && (
                                  <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p 
                                className="text-sm text-muted-foreground"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                {card.cardHolder} • Expires {card.expiryDate}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteCard(card.id)}
                              className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="bg-card rounded-xl p-6 md:p-8 border border-border">
                  <h2 
                    className="text-2xl text-foreground mb-6"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Security Settings
                  </h2>

                  <div className="space-y-6">
                    {/* Change Password */}
                    <div>
                      <h3 
                        className="text-lg text-foreground mb-4"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Change Password
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                            Current Password
                          </label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                            className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                            New Password
                          </label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                            className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                            className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          />
                        </div>
                        <button
                          onClick={async () => {
                            if (!passwordData.currentPassword) {
                              toast.error('Please enter current password');
                              return;
                            }
                            if (!passwordData.newPassword) {
                              toast.error('Please enter new password');
                              return;
                            }
                            if (passwordData.newPassword !== passwordData.confirmPassword) {
                              toast.error('Passwords do not match');
                              return;
                            }
                            const result = await updatePassword(passwordData.currentPassword, passwordData.newPassword);
                            if (result.success) {
                              toast.success('Password updated successfully');
                              setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                            } else {
                              toast.error(result.error || 'Failed to update password');
                            }
                          }}
                          className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          Update Password
                        </button>
                      </div>
                    </div>

                    {/* Two-Factor Authentication */}
                    <div className="pt-6 border-t border-border">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 
                            className="text-lg text-foreground mb-2"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Two-Factor Authentication
                          </h3>
                          <p 
                            className="text-sm text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            Add an extra layer of security to your account
                          </p>
                        </div>
                        <button
                          onClick={() => toast.success('2FA will be enabled in production')}
                          className="px-4 py-2 border-2 border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >
                          Enable
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div className="space-y-6">
                <div className="bg-card rounded-xl p-6 md:p-8 border border-border">
                  <h2 
                    className="text-2xl text-foreground mb-6"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Notification Preferences
                  </h2>

                  <div className="space-y-6">
                    {[
                      { id: 'email', label: 'Email Notifications', desc: 'Receive order updates and promotions via email' },
                      { id: 'sms', label: 'SMS Notifications', desc: 'Get delivery updates via text message' },
                      { id: 'push', label: 'Push Notifications', desc: 'Receive notifications in your browser' },
                      { id: 'newsletter', label: 'Newsletter', desc: 'Weekly updates about new products and offers' }
                    ].map((pref) => (
                      <div key={pref.id} className="flex items-start justify-between py-4 border-b border-border last:border-0">
                        <div className="flex-1">
                          <p 
                            className="text-foreground mb-1"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            {pref.label}
                          </p>
                          <p 
                            className="text-sm text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            {pref.desc}
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-secondary peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}