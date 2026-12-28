import { createContext, useContext, useState, ReactNode } from 'react';
import { logActivity } from './activity-logger';
import { notifyUserRegistered } from './notification-service';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  zipCode?: string;
  createdAt: string;
  accountType: 'user' | 'supplier';
  status?: 'active' | 'inactive';
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED'; // For suppliers
  supplierId?: string; // For suppliers
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  signUp: (email: string, password: string, name: string, accountType: 'user' | 'supplier') => Promise<{ success: boolean; error?: string }>;
  signOut: () => void;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Read the saved login. Done before the first render, otherwise reloading a
// protected page redirects to the login screen.
function loadStoredAuth() {
  const storedAuth = localStorage.getItem('styleup_user_auth');
  if (storedAuth) {
    try {
      const auth = JSON.parse(storedAuth);
      if (auth.expiresAt && Date.now() < auth.expiresAt) {
        return auth;
      }
    } catch (error) {
      console.error('Failed to parse stored login:', error);
    }
    localStorage.removeItem('styleup_user_auth');
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [storedAuth] = useState(loadStoredAuth);
  const [user, setUser] = useState<User | null>(storedAuth?.user ?? null);
  const [token, setToken] = useState<string | null>(storedAuth?.token ?? null);

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
    try {
      console.log('🔵 SignIn attempt:', email);
      
      // Call the real backend API
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success && data.data) {
        const userData = data.data.user;
        const token = data.data.token;

        // Determine account type from role
        const accountType = userData.role === 'SUPPLIER' ? 'supplier' : 'user';
        
        // Format user data
        const user: User = {
          id: userData.user_id.toString(),
          email: userData.email,
          name: userData.customer_name || userData.business_name || userData.email.split('@')[0],
          phone: userData.phone || userData.contact,
          accountType: accountType,
          status: userData.status?.toLowerCase() as 'active' | 'inactive',
          createdAt: userData.created_at || new Date().toISOString(),
          approvalStatus: userData.approval_status, // For suppliers
          supplierId: userData.supplier_id?.toString() // For suppliers
        };

        setUser(user);
        setToken(token);

        // Store token and user data in localStorage
        localStorage.setItem('styleup_user_auth', JSON.stringify({
          user,
          token,
          expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
        }));

        // Log the login activity
        logActivity({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          accountType: user.accountType,
          action: 'login',
          details: `Successful login from ${navigator.userAgent.substring(0, 50)}...`
        });

        console.log('✅ Login successful:', user.name);
        return { success: true, user };
      } else {
        console.log('❌ Login failed:', data.message);
        return { success: false, error: data.message || 'Invalid credentials' };
      }
    } catch (error) {
      console.error('💥 Login error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
  };

  const signUp = async (email: string, password: string, name: string, accountType: 'user' | 'supplier'): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('🔵 SignUp attempt:', email, accountType);
      
      // Split name into first and last name
      const nameParts = name.trim().split(' ');
      const firstName = nameParts[0] || name;
      const lastName = nameParts.slice(1).join(' ') || nameParts[0];
      
      // Prepare registration data
      const registrationData: any = {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        role: accountType === 'supplier' ? 'SUPPLIER' : 'CUSTOMER'
      };
      
      // If supplier, add business name
      if (accountType === 'supplier') {
        registrationData.business_name = name;
      }
      
      // Call the real backend API
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/register.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      const data = await response.json();

      if (data.success && data.data) {
        const userData = data.data.user;
        const token = data.data.token;

        // Determine account type from role
        const userAccountType = userData.role === 'SUPPLIER' ? 'supplier' : 'user';
        
        // Format user data
        const user: User = {
          id: userData.user_id.toString(),
          email: userData.email,
          name: userData.customer_name || userData.business_name || name,
          phone: userData.phone || userData.contact,
          accountType: userAccountType,
          status: userData.status?.toLowerCase() as 'active' | 'inactive',
          createdAt: userData.created_at || new Date().toISOString()
        };

        setUser(user);
        setToken(token);

        // Store token and user data in localStorage
        localStorage.setItem('styleup_user_auth', JSON.stringify({
          user,
          token,
          expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
        }));

        // Log the registration activity
        logActivity({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          accountType: user.accountType,
          action: 'register',
          details: `New ${accountType} account created`
        });

        // Notify admins about new registration
        notifyUserRegistered(user.name, accountType);

        console.log('✅ Registration successful:', user.name);
        return { success: true };
      } else {
        console.log('❌ Registration failed:', data.message);
        return { success: false, error: data.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('💥 Registration error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
  };

  const signOut = () => {
    if (user) {
      // Log the logout activity
      logActivity({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        accountType: user.accountType,
        action: 'logout',
        details: 'User logged out'
      });
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('styleup_user_auth');
  };

  const updateProfile = async (updates: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'User not logged in' };
    }

    try {
      // Get stored auth token
      const storedAuth = localStorage.getItem('styleup_user_auth');
      if (!storedAuth) {
        return { success: false, error: 'Authentication token not found' };
      }

      const { token } = JSON.parse(storedAuth);

      // Call backend API to update profile
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/update-profile.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (data.success) {
        // Update local user state
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);

        // Update stored auth with new user data
        const storedAuthData = JSON.parse(storedAuth);
        storedAuthData.user = updatedUser;
        localStorage.setItem('styleup_user_auth', JSON.stringify(storedAuthData));

        // Log the profile update activity
        logActivity({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          accountType: user.accountType,
          action: 'profile_update',
          details: 'Profile information updated'
        });

        return { success: true };
      }

      return { success: false, error: data.message || 'Failed to update profile' };
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'User not logged in' };
    }

    try {
      // Get stored auth token
      const storedAuth = localStorage.getItem('styleup_user_auth');
      if (!storedAuth) {
        return { success: false, error: 'Authentication token not found' };
      }

      const { token } = JSON.parse(storedAuth);

      // Call backend API to update password
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/update-password.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Log the password update activity
        logActivity({
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          accountType: user.accountType,
          action: 'password_change',
          details: 'Password updated'
        });

        return { success: true };
      } else {
        return { success: false, error: data.message || 'Failed to update password' };
      }
    } catch (error) {
      console.error('Password update error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    token,
    signIn,
    signUp,
    signOut,
    updateProfile,
    updatePassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}