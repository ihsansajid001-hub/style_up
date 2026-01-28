import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { logActivity } from './activity-logger';
import { addUser as addUserToDataStore, addSupplier, getSuppliers, syncSupplierStats } from './data-store';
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
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
  signUp: (email: string, password: string, name: string, accountType: 'user' | 'supplier') => Promise<{ success: boolean; error?: string }>;
  signOut: () => void;
  updateProfile: (updates: Partial<User>) => void;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('styleup_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('styleup_user');
      }
    }

    // Initialize demo users on mount
    const storedUsers = localStorage.getItem('styleup_users');
    let users = [];
    
    try {
      users = storedUsers ? JSON.parse(storedUsers) : [];
    } catch (error) {
      console.error('Corrupted users data, resetting...', error);
      users = [];
    }

    // Check if demo users exist
    const hasDemoUser = users.some((u: any) => u.email === 'user@styleup.com');
    const hasDemoSupplier = users.some((u: any) => u.email === 'supplier@styleup.com');

    if (!hasDemoUser || !hasDemoSupplier) {
      // Add missing demo users
      if (!hasDemoUser) {
        users.push({
          id: '1',
          email: 'user@styleup.com',
          password: 'password123',
          name: 'Demo User',
          createdAt: new Date().toISOString(),
          accountType: 'user',
          status: 'active'
        });
      }
      if (!hasDemoSupplier) {
        users.push({
          id: '2',
          email: 'supplier@styleup.com',
          password: 'password123',
          name: 'Demo Supplier',
          createdAt: new Date().toISOString(),
          accountType: 'supplier',
          status: 'active'
        });
      }
      localStorage.setItem('styleup_users', JSON.stringify(users));
      console.log('Demo accounts initialized successfully');
    }
  }, []);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('styleup_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('styleup_user');
    }
  }, [user]);

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
    // Mock authentication - in production, this would call your PHP backend
    const storedUsers = localStorage.getItem('styleup_users');
    const users = storedUsers ? JSON.parse(storedUsers) : [];
    
    console.log('SignIn attempt:', { email, totalUsers: users.length });
    
    // Check if email exists
    const userWithEmail = users.find((u: any) => u.email === email);
    
    if (!userWithEmail) {
      console.log('Email not found:', email);
      return { success: false, error: 'This email is not registered. Please sign up first.' };
    }
    
    console.log('Email found, checking password...');
    
    // Check if password matches
    const foundUser = users.find((u: any) => u.email === email && u.password === password);
    
    if (foundUser) {
      console.log('Password correct, logging in user:', foundUser.name);
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      
      // Log the login activity
      logActivity({
        userId: userWithoutPassword.id,
        userName: userWithoutPassword.name,
        userEmail: userWithoutPassword.email,
        accountType: userWithoutPassword.accountType,
        action: 'login',
        details: `Successful login from ${navigator.userAgent.substring(0, 50)}...`
      });
      
      return { success: true, user: userWithoutPassword };
    } else {
      console.log('Password incorrect');
      return { success: false, error: 'Incorrect password. Please try again.' };
    }
  };

  const signUp = async (email: string, password: string, name: string, accountType: 'user' | 'supplier'): Promise<{ success: boolean; error?: string }> => {
    // Mock registration - in production, this would call your PHP backend
    const storedUsers = localStorage.getItem('styleup_users');
    const users = storedUsers ? JSON.parse(storedUsers) : [];
    
    // Check if user already exists
    if (users.find((u: any) => u.email === email)) {
      return { success: false, error: 'Email already registered' };
    }
    
    // Create new user
    const newUser = {
      id: Date.now().toString(),
      email,
      password, // In production, never store plain passwords!
      name,
      createdAt: new Date().toISOString(),
      accountType,
      status: 'active'
    };
    
    users.push(newUser);
    localStorage.setItem('styleup_users', JSON.stringify(users));
    
    // Dispatch custom event for real-time updates
    window.dispatchEvent(new CustomEvent('userRegistered', { detail: newUser }));
    
    // Sign in the new user
    const { password: _, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    
    // Sync with data-store for admin dashboard
    addUserToDataStore({
      id: userWithoutPassword.id,
      name: userWithoutPassword.name,
      email: userWithoutPassword.email,
      role: accountType === 'supplier' ? 'supplier' : 'user',
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      totalOrders: 0,
      totalSpent: 0
    });
    
    // If supplier, add to suppliers table
    if (accountType === 'supplier') {
      const suppliers = getSuppliers();
      const supplierExists = suppliers.find(s => s.email === email);
      
      if (!supplierExists) {
        addSupplier({
          id: 'sup_' + userWithoutPassword.id,
          name: userWithoutPassword.name,
          email: userWithoutPassword.email,
          phone: userWithoutPassword.phone || '',
          address: userWithoutPassword.address || '',
          city: userWithoutPassword.city || '',
          country: userWithoutPassword.country || '',
          category: 'General',
          status: 'active',
          productsSupplied: 0,
          totalRevenue: 0,
          rating: 5.0,
          joinDate: new Date().toISOString().split('T')[0]
        });
      }
    }
    
    // Log the registration activity
    logActivity({
      userId: userWithoutPassword.id,
      userName: userWithoutPassword.name,
      userEmail: userWithoutPassword.email,
      accountType: userWithoutPassword.accountType,
      action: 'register',
      details: `New ${accountType} account created`
    });
    
    // Notify admins about new registration
    notifyUserRegistered(userWithoutPassword.name, accountType);
    
    return { success: true };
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
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      
      // Update in users storage too
      const storedUsers = localStorage.getItem('styleup_users');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      const updatedUsers = users.map((u: any) => 
        u.id === user.id ? { ...u, ...updates } : u
      );
      localStorage.setItem('styleup_users', JSON.stringify(updatedUsers));
      
      // Log the profile update activity
      logActivity({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        accountType: user.accountType,
        action: 'profile_update',
        details: 'Profile information updated'
      });
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (user) {
      const storedUsers = localStorage.getItem('styleup_users');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      
      // Find the user
      const foundUser = users.find((u: any) => u.id === user.id);
      
      if (!foundUser) {
        return { success: false, error: 'User not found' };
      }
      
      // Check if current password matches
      if (foundUser.password !== currentPassword) {
        return { success: false, error: 'Current password is incorrect' };
      }
      
      // Update password
      foundUser.password = newPassword;
      localStorage.setItem('styleup_users', JSON.stringify(users));
      
      // Log the password update activity
      logActivity({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        accountType: user.accountType,
        action: 'password_update',
        details: 'Password updated'
      });
      
      return { success: true };
    }
    return { success: false, error: 'User not logged in' };
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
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