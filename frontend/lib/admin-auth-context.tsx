import { createContext, useContext, useState, ReactNode } from 'react';
import { logActivity } from './activity-logger';

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'super_admin';
  createdAt: string;
  avatar?: string;
}

interface AdminAuthContextType {
  admin: Admin | null;
  isAdminAuthenticated: boolean;
  adminSignIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminSignOut: () => void;
  updateAdminPassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateAdminProfile: (updates: Partial<Admin>) => Promise<{ success: boolean; error?: string }>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

// Read the saved login. Done before the first render, otherwise reloading a
// protected page redirects to the login screen.
function loadStoredAuth() {
  const storedAuth = localStorage.getItem('styleup_admin_auth');
  if (storedAuth) {
    try {
      const auth = JSON.parse(storedAuth);
      if (auth.expiresAt && Date.now() < auth.expiresAt) {
        return auth;
      }
    } catch (error) {
      console.error('Failed to parse stored login:', error);
    }
    localStorage.removeItem('styleup_admin_auth');
  }
  return null;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(() => loadStoredAuth()?.admin ?? null);

  const adminSignIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Call the real backend API
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
      console.log('Admin login API URL:', `${apiUrl}/admin/login.php`);
      
      const response = await fetch(`${apiUrl}/admin/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('Response status:', response.status);
      const data = await response.json();

      if (data.success && data.data) {
        const adminData = data.data.admin;
        const token = data.data.token;

        // Store admin data and token
        const admin: Admin = {
          id: adminData.admin_id.toString(),
          email: adminData.email,
          name: adminData.name || adminData.email.split('@')[0],
          role: 'admin',
          createdAt: adminData.created_at || new Date().toISOString(),
          avatar: adminData.profile_picture || undefined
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

  // Send a change to the backend with the saved admin token
  const adminRequest = async (endpoint: string, body: object) => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
    const { token } = JSON.parse(localStorage.getItem('styleup_admin_auth') || '{}');
    const response = await fetch(`${apiUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    return response.json();
  };

  const updateAdminPassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (!admin) {
      return { success: false, error: 'Admin not authenticated' };
    }

    try {
      const data = await adminRequest('/admin/update-password.php', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      return data.success ? { success: true } : { success: false, error: data.message };
    } catch (error) {
      console.error('Admin password update error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
  };

  const updateAdminProfile = async (updates: Partial<Admin>): Promise<{ success: boolean; error?: string }> => {
    if (!admin) {
      return { success: false, error: 'Admin not authenticated' };
    }

    try {
      const { name, email, avatar } = { ...admin, ...updates };
      const data = await adminRequest('/admin/update-profile.php', { name, email, avatar });
      if (!data.success) {
        return { success: false, error: data.message };
      }

      const updatedAdmin: Admin = {
        ...admin,
        name: data.data.name,
        email: data.data.email,
        avatar: data.data.profile_picture || undefined,
      };
      setAdmin(updatedAdmin);

      // Keep the token, only replace the admin details
      const storedAuth = JSON.parse(localStorage.getItem('styleup_admin_auth') || '{}');
      localStorage.setItem('styleup_admin_auth', JSON.stringify({ ...storedAuth, admin: updatedAdmin }));
      return { success: true };
    } catch (error) {
      console.error('Admin profile update error:', error);
      return { success: false, error: 'Failed to connect to server' };
    }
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