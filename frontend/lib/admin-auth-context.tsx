import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { logActivity } from './activity-logger';

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
  createdAt: string;
}

interface AdminAuthContextType {
  admin: Admin | null;
  isAdminAuthenticated: boolean;
  adminSignIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminSignOut: () => void;
  updateAdminPassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateAdminProfile: (updates: Partial<Admin>) => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);

  // Load admin from localStorage on mount
  useEffect(() => {
    const storedAuth = localStorage.getItem('styleup_admin_auth');
    if (storedAuth) {
      try {
        const { admin: storedAdmin, token, expiresAt } = JSON.parse(storedAuth);
        
        // Check if token is expired
        if (expiresAt && Date.now() < expiresAt) {
          setAdmin(storedAdmin);
        } else {
          // Token expired, clear storage
          localStorage.removeItem('styleup_admin_auth');
        }
      } catch (error) {
        console.error('Failed to parse stored admin auth:', error);
        localStorage.removeItem('styleup_admin_auth');
      }
    }
  }, []);

  // Save admin to localStorage whenever it changes
  useEffect(() => {
    // Admin auth is now saved in adminSignIn, not here
    // This prevents overwriting the token
  }, [admin]);

  const adminSignIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Call the real backend API
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
      console.log('Admin login API URL:', `${apiUrl}/admin/login.php`);
      console.log('Login credentials:', { email, password: '***' });
      
      const response = await fetch(`${apiUrl}/admin/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (data.success && data.data) {
        const adminData = data.data.admin;
        const token = data.data.token;

        // Store admin data and token
        const admin: Admin = {
          id: adminData.admin_id.toString(),
          email: adminData.email,
          name: adminData.name || adminData.email.split('@')[0],
          role: 'admin',
          createdAt: adminData.created_at || new Date().toISOString()
        };

        setAdmin(admin);

        // Store token and admin data in localStorage
        localStorage.setItem('styleup_admin_auth', JSON.stringify({
          admin,
          token,
          expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
        }));

        // Log the admin login activity
        logActivity({
          userId: admin.id,
          userName: admin.name,
          userEmail: admin.email,
          accountType: 'admin',
          action: 'login',
          details: `Admin login from ${navigator.userAgent.substring(0, 50)}...`
        });

        return { success: true };
      } else {
        return { success: false, error: data.message || 'Invalid admin credentials' };
      }
    } catch (error) {
      console.error('Admin login error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
  };

  const adminSignOut = () => {
    if (admin) {
      // Log the admin logout activity
      logActivity({
        userId: admin.id,
        userName: admin.name,
        userEmail: admin.email,
        accountType: 'admin',
        action: 'logout',
        details: 'Admin logged out'
      });
    }
    setAdmin(null);
    localStorage.removeItem('styleup_admin_auth');
  };

  const updateAdminPassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (!admin) {
      return { success: false, error: 'Admin not authenticated' };
    }

    const storedAdmins = localStorage.getItem('styleup_admins');
    const admins = storedAdmins ? JSON.parse(storedAdmins) : [];
    
    const foundAdmin = admins.find((a: any) => a.email === admin.email && a.password === currentPassword);
    
    if (foundAdmin) {
      foundAdmin.password = newPassword;
      localStorage.setItem('styleup_admins', JSON.stringify(admins));
      
      // Update the admin object in state
      const { password: _, ...adminWithoutPassword } = foundAdmin;
      setAdmin(adminWithoutPassword);
      
      return { success: true };
    } else {
      return { success: false, error: 'Invalid current password' };
    }
  };

  const updateAdminProfile = (updates: Partial<Admin>) => {
    if (!admin) {
      return;
    }

    const updatedAdmin = { ...admin, ...updates };
    setAdmin(updatedAdmin);
    localStorage.setItem('styleup_admin', JSON.stringify(updatedAdmin));
  };

  const value: AdminAuthContextType = {
    admin,
    isAdminAuthenticated: !!admin,
    adminSignIn,
    adminSignOut,
    updateAdminPassword,
    updateAdminProfile
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}