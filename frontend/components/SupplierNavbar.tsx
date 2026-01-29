import { useState } from 'react';
import { User, Settings, Lock, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useTheme } from '../lib/theme-context';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface SupplierNavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function SupplierNavbar({ currentPage, onNavigate }: SupplierNavbarProps) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    avatar: user?.avatar || '',
    phone: user?.phone || '',
    address: user?.address || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleSignOut = () => {
    signOut();
    toast.success('Signed out successfully');
    onNavigate('home');
  };

  const handleSaveProfile = () => {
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
    }

    // In a real app, this would update the supplier profile in the backend
    toast.success('Profile updated successfully');
    setShowEditProfile(false);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-background border-b border-border/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18 md:h-20">
            {/* Left - Empty for balance */}
            <div className="w-32"></div>

            {/* Center - Logo */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="cursor-pointer flex-shrink-0"
              onClick={() => onNavigate('supplier-dashboard')}
            >
              <span className="text-xl sm:text-2xl text-foreground tracking-tight whitespace-nowrap" style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600 }}>
                Style Up <span className="text-primary text-base">Supplier</span>
              </span>
            </motion.div>

            {/* Right - Supplier Profile */}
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
                  aria-label="Supplier menu"
                >
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  )}
                </motion.button>

                {/* Supplier Dropdown */}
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
                      <button 
                        onClick={() => {
                          onNavigate('supplier-dashboard');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full px-4 py-3 border-b border-border hover:bg-secondary/50 transition-colors flex items-center space-x-3"
                      >
                        {user?.avatar ? (
                          <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                            <User className="w-6 h-6 text-primary" />
                          </div>
                        )}
                        <div className="flex-1 text-left">
                          <p className="text-sm text-foreground font-medium truncate">{user?.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                          <p className="text-xs text-primary font-semibold">Supplier Account</p>
                        </div>
                      </button>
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
                Edit Supplier Profile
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
                  Business/Supplier Name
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

              {/* Phone */}
              <div>
                <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  placeholder="+1 234 567 8900"
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Business Address
                </label>
                <textarea
                  value={profileData.address}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  placeholder="Enter your business address"
                  rows={3}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground resize-none"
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
    </>
  );
}
