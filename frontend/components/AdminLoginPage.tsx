import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Shield, LogIn, ArrowLeft } from 'lucide-react';
import { useAdminAuth } from '../lib/admin-auth-context';
import { toast } from 'sonner';

interface AdminLoginPageProps {
  onNavigate: (page: string) => void;
}

export function AdminLoginPage({ onNavigate }: AdminLoginPageProps) {
  const { adminSignIn } = useAdminAuth();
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
    setIsLoading(true);

    try {
      const result = await adminSignIn(formData.email, formData.password);
      if (result.success) {
        toast.success('Admin login successful. Welcome!');
        onNavigate('admin-dashboard');
      } else {
        toast.error(result.error || 'Invalid admin credentials. Please try again.');
      }
    } catch (error) {
      toast.error('Invalid admin credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary/30 via-background to-secondary/20 py-12 px-3 sm:px-4 md:px-6 lg:px-8 flex items-center">
      <div className="max-w-md mx-auto w-full">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground mb-4 shadow-2xl"
          >
            <Shield className="w-10 h-10" />
          </motion.div>
          <h1 
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Admin Portal
          </h1>
          <p 
            className="text-muted-foreground text-base md:text-lg"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Secure administrator access
          </p>
        </motion.div>

        {/* Admin Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-card rounded-2xl shadow-2xl p-6 md:p-8 border-2 border-primary/20"
        >
          <div className="mb-6 p-4 bg-primary/10 rounded-lg border border-primary/30">
            <div className="flex items-center space-x-2 text-primary mb-2">
              <Shield className="w-5 h-5" />
              <span 
                className="font-medium"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Administrator Access Only
              </span>
            </div>
            <p 
              className="text-sm text-muted-foreground"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              This area is restricted to authorized personnel only.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label 
                htmlFor="email"
                className="block text-sm text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Admin Email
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
                  className="w-full pl-12 pr-4 py-3 rounded-lg bg-input-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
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
                Admin Password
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
                  className="w-full pl-12 pr-12 py-3 rounded-lg bg-input-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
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

            {/* Account from migrate.php --demo, only shown while developing */}
            {import.meta.env.DEV && (
              <div className="bg-secondary/50 rounded-lg p-3 text-xs space-y-1">
                <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  <strong>Demo Admin Credentials:</strong>
                </p>
                <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Email: admin@demo.test | Password: demo-password
                </p>
              </div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </div>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>Admin Sign In</span>
                </>
              )}
            </motion.button>
          </form>

          {/* User Login Link */}
          <div className="mt-6 text-center pt-6 border-t border-border">
            <p 
              className="text-muted-foreground text-sm"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Not an admin?{' '}
              <button
                onClick={() => onNavigate('login')}
                className="text-primary hover:text-primary/80 transition-colors font-medium"
              >
                Return to Store Login
              </button>
            </p>
          </div>
        </motion.div>

        {/* Back to Home Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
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

        {/* Security Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center"
        >
          <p 
            className="text-xs text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Protected by secure authentication
          </p>
        </motion.div>
      </div>
    </div>
  );
}