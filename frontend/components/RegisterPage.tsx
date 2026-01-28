import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, User, Phone, UserPlus, ShoppingBag, Store, ArrowLeft } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { toast } from 'sonner';

interface RegisterPageProps {
  onNavigate: (page: string) => void;
}

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const { signUp } = useAuth();
  const [accountType, setAccountType] = useState<'user' | 'supplier' | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);

    try {
      const result = await signUp(formData.email, formData.password, formData.name, accountType || 'user');
      if (result.success) {
        toast.success(`${accountType === 'supplier' ? 'Supplier' : 'User'} account created successfully! Welcome to Style Up.`);
        
        // Navigate based on account type
        if (accountType === 'supplier') {
          onNavigate('supplier-dashboard');
        } else {
          onNavigate('user-profile');
        }
      } else {
        toast.error(result.error || 'Registration failed. Please try again.');
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // If no account type selected, show selection screen
  if (!accountType) {
    return (
      <div className="min-h-screen bg-secondary/20 py-12 px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary text-primary-foreground mb-6"
            >
              <ShoppingBag className="w-10 h-10" />
            </motion.div>
            <h1 
              className="text-4xl md:text-5xl text-foreground mb-3"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Join Style Up
            </h1>
            <p 
              className="text-muted-foreground text-lg md:text-xl"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Choose your account type to get started
            </p>
          </motion.div>

          {/* Account Type Selection */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* User Account */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              whileHover={{ y: -8 }}
              onClick={() => setAccountType('user')}
              className="bg-card rounded-2xl shadow-xl p-8 border-2 border-border hover:border-primary cursor-pointer transition-all group"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-primary/10 group-hover:bg-primary flex items-center justify-center transition-colors">
                  <ShoppingBag className="w-10 h-10 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h2 
                  className="text-3xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Customer Account
                </h2>
                <p 
                  className="text-muted-foreground text-base"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Browse and purchase products, track orders, manage your wishlist, and enjoy personalized shopping experience
                </p>
                <ul className="text-left space-y-2 w-full">
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Shop from our collection</span>
                  </li>
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Track your orders</span>
                  </li>
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Save to wishlist</span>
                  </li>
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Manage your profile</span>
                  </li>
                </ul>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium transition-all"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Continue as Customer
                </motion.button>
              </div>
            </motion.div>

            {/* Supplier Account */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              whileHover={{ y: -8 }}
              onClick={() => setAccountType('supplier')}
              className="bg-card rounded-2xl shadow-xl p-8 border-2 border-border hover:border-primary cursor-pointer transition-all group"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-primary/10 group-hover:bg-primary flex items-center justify-center transition-colors">
                  <Store className="w-10 h-10 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h2 
                  className="text-3xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Supplier Account
                </h2>
                <p 
                  className="text-muted-foreground text-base"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Sell your products on Style Up, manage your inventory, view sales analytics, and grow your business
                </p>
                <ul className="text-left space-y-2 w-full">
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Add and manage products</span>
                  </li>
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Track your sales</span>
                  </li>
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>Manage inventory</span>
                  </li>
                  <li className="flex items-start space-x-2 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span className="text-primary mt-1">✓</span>
                    <span>View analytics</span>
                  </li>
                </ul>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium transition-all"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Continue as Supplier
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* Sign In Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center mb-6"
          >
            <p 
              className="text-muted-foreground"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Already have an account?{' '}
              <button
                onClick={() => onNavigate('login')}
                className="text-primary hover:text-primary/80 transition-colors font-medium"
              >
                Sign in
              </button>
            </p>
          </motion.div>

          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <button
              onClick={() => onNavigate('home')}
              className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center space-x-2"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Registration form after account type is selected
  return (
    <div className="min-h-screen bg-secondary/20 py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4"
          >
            {accountType === 'supplier' ? <Store className="w-8 h-8" /> : <ShoppingBag className="w-8 h-8" />}
          </motion.div>
          <h1 
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            {accountType === 'supplier' ? 'Supplier Registration' : 'Customer Registration'}
          </h1>
          <p 
            className="text-muted-foreground text-base md:text-lg"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {accountType === 'supplier' ? 'Start selling on Style Up' : 'Join Style Up and start shopping'}
          </p>
        </motion.div>

        {/* Registration Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-card rounded-2xl shadow-xl p-6 md:p-8 border border-border"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div className="space-y-2">
              <label 
                htmlFor="name"
                className="block text-sm text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                {accountType === 'supplier' ? 'Business/Supplier Name' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder={accountType === 'supplier' ? 'Your Business Name' : 'John Doe'}
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label 
                htmlFor="email"
                className="block text-sm text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder="your@email.com"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>
            </div>

            {/* Phone Field */}
            <div className="space-y-2">
              <label 
                htmlFor="phone"
                className="block text-sm text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Phone Number {accountType === 'user' && '(Optional)'}
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required={accountType === 'supplier'}
                  className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder="+1 234 567 8900"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label 
                htmlFor="password"
                className="block text-sm text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  className="w-full pl-12 pr-12 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder="Enter your password"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Must be at least 8 characters
              </p>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <label 
                htmlFor="confirmPassword"
                className="block text-sm text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-12 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder="Confirm your password"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="flex items-start space-x-2">
              <input
                type="checkbox"
                id="terms"
                required
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0 mt-1"
              />
              <label 
                htmlFor="terms"
                className="text-sm text-muted-foreground cursor-pointer"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                I agree to the Terms of Service and Privacy Policy
              </label>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  <span>Creating account...</span>
                </div>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  <span>Create {accountType === 'supplier' ? 'Supplier' : 'Customer'} Account</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Back to Account Type Selection */}
          <div className="mt-6 text-center">
            <button
              onClick={() => setAccountType(null)}
              className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors px-4 py-2"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Change account type</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}