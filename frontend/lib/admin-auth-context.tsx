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
    const storedAdmin = localStorage.getItem('styleup_admin');
    if (storedAdmin) {
      try {
        setAdmin(JSON.parse(storedAdmin));
      } catch (error) {
        console.error('Failed to parse stored admin:', error);
        localStorage.removeItem('styleup_admin');
      }
    }

    // Initialize demo admin if they don't exist OR if there's corruption
    const storedAdmins = localStorage.getItem('styleup_admins');
    let admins = [];
    
    try {
      admins = storedAdmins ? JSON.parse(storedAdmins) : [];
    } catch (error) {
      console.error('Corrupted admins data, resetting...', error);
      admins = [];
    }

    // Check if demo admin exists
    const hasDemoAdmin = admins.some((a: any) => a.email === 'admin@styleup.com');

    if (!hasDemoAdmin) {
      // Add demo admin
      admins.push({
        id: 'admin_1',
        email: 'admin@styleup.com',
        password: 'admin123',
        name: 'Admin User',
        role: 'super_admin',
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('styleup_admins', JSON.stringify(admins));
      console.log('Demo admin initialized successfully');
    }
  }, []);

  // Save admin to localStorage whenever it changes
  useEffect(() => {
    if (admin) {
      localStorage.setItem('styleup_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('styleup_admin');
    }
  }, [admin]);

  const adminSignIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Mock admin authentication - in production, this would call your PHP backend
    const storedAdmins = localStorage.getItem('styleup_admins');
    const admins = storedAdmins ? JSON.parse(storedAdmins) : [];
    
    const foundAdmin = admins.find((a: any) => a.email === email && a.password === password);
    
    if (foundAdmin) {
      const { password: _, ...adminWithoutPassword } = foundAdmin;
      setAdmin(adminWithoutPassword);
      
      // Log the admin login activity
      logActivity({
        userId: adminWithoutPassword.id,
        userName: adminWithoutPassword.name,
        userEmail: adminWithoutPassword.email,
        accountType: 'admin',
        action: 'login',
        details: `Admin login from ${navigator.userAgent.substring(0, 50)}...`
      });
      
      return { success: true };
    } else {
      return { success: false, error: 'Invalid admin credentials' };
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