import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { toast } from 'sonner';

interface LoginPageProps {
  onNavigate: (page: string) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { signIn } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate fields
    if (!formData.email || !formData.password) {
      console.log('🔴 Validation failed: Empty fields');
      toast.error('Please fill in all fields');
      return;
    }
    
    console.log('🔵 Login attempt started:', formData.email);
    setIsLoading(true);

    try {
      const result = await signIn(formData.email, formData.password);
      console.log('🔵 Login result:', result);
      
      if (result.success) {
        console.log('✅ Login successful');
        toast.success('Welcome back! Login successful.');
        
        // Redirect based on account type
        if (result.user?.accountType === 'supplier') {
          onNavigate('supplier-dashboard');
        } else {
          onNavigate('user-profile');
        }
      } else {
        // Show the specific error message from auth
        console.log('❌ Login failed:', result.error);
        toast.error(result.error || 'Login failed. Please try again.');
      }
    } catch (error) {
      console.error('💥 Login error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
      console.log('🔵 Login attempt completed');
    }
  };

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
            <ShoppingBag className="w-8 h-8" />
          </motion.div>
          <h1 
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Welcome Back
          </h1>
          <p 
            className="text-muted-foreground text-base md:text-lg"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Sign in as Customer or Supplier
          </p>
        </motion.div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-card rounded-2xl shadow-xl p-6 md:p-8 border border-border"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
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
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
                />
                <span 
                  className="text-sm text-muted-foreground"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Remember me
                </span>
              </label>
              <button
                type="button"
                onClick={() => {
                  toast.info('Send us a message and we will help you get back into your account');
                  onNavigate('contact');
                }}
                className="text-sm text-primary hover:text-primary/80 transition-colors"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Forgot password?
              </button>
            </div>

            {/* Accounts from migrate.php --demo, only shown while developing */}
            {import.meta.env.DEV && (
              <div className="bg-secondary/50 rounded-lg p-4 text-sm space-y-2">
                <p className="text-foreground font-semibold" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  Demo Login:
                </p>
                <div className="space-y-1">
                  <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <strong>Customer:</strong> customer@demo.test | demo-password
                  </p>
                  <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <strong>Supplier:</strong> fashion@demo.test | demo-password
                  </p>
                </div>
              </div>
            )}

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
                  <span>Signing in...</span>
                </div>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Sign In</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p 
              className="text-muted-foreground"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Don't have an account?{' '}
              <button
                onClick={() => onNavigate('register')}
                className="text-primary hover:text-primary/80 transition-colors font-medium"
              >
                Sign up
              </button>
            </p>
          </div>
        </motion.div>

        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-6"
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