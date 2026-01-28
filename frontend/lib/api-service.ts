/**
 * API Service Layer
 * Replace the mock functions with real fetch() calls to your PHP backend
 * All components use this service, so you only need to update this ONE file
 */

// ============================================
// CONFIGURATION - UPDATE THESE WHEN READY
// ============================================
const API_BASE_URL = 'http://localhost/styleup-api/api'; // Your PHP backend URL
const USE_REAL_API = false; // Set to TRUE when connecting to PHP/MySQL (you'll do this later)

// ============================================
// USER MANAGEMENT API
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  accountType: 'user' | 'supplier';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  totalOrders?: number;
  totalSpent?: number;
  profilePicture?: string;
}

export const userAPI = {
  // Register new user
  register: async (userData: Partial<User>): Promise<{ success: boolean; error?: string; user?: User }> => {
    if (USE_REAL_API) {
      // TODO: Replace with your PHP endpoint
      const response = await fetch(`${API_BASE_URL}/users/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      return await response.json();
    } else {
      // Mock: localStorage
      const storedUsers = localStorage.getItem('styleup_users');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      
      if (users.find((u: any) => u.email === userData.email)) {
        return { success: false, error: 'Email already registered' };
      }
      
      const newUser: User = {
        id: Date.now().toString(),
        email: userData.email!,
        password: userData.password,
        name: userData.name!,
        accountType: userData.accountType!,
        status: 'active',
        createdAt: new Date().toISOString(),
        phone: userData.phone,
        address: userData.address,
        city: userData.city,
        country: userData.country,
        totalOrders: 0,
        totalSpent: 0
      };
      
      users.push(newUser);
      localStorage.setItem('styleup_users', JSON.stringify(users));
      
      // Trigger real-time event
      window.dispatchEvent(new CustomEvent('userRegistered', { detail: newUser }));
      
      const { password, ...userWithoutPassword } = newUser;
      return { success: true, user: userWithoutPassword };
    }
  },

  // Get all users (for admin)
  getAll: async (): Promise<User[]> => {
    if (USE_REAL_API) {
      // TODO: Replace with your PHP endpoint
      const response = await fetch(`${API_BASE_URL}/users/get-all.php`);
      const data = await response.json();
      return data.users || [];
    } else {
      // Mock: localStorage
      const storedUsers = localStorage.getItem('styleup_users');
      return storedUsers ? JSON.parse(storedUsers) : [];
    }
  },

  // Update user
  update: async (userId: string, updates: Partial<User>): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      // TODO: Replace with your PHP endpoint
      const response = await fetch(`${API_BASE_URL}/users/update.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...updates })
      });
      return await response.json();
    } else {
      // Mock: localStorage
      const storedUsers = localStorage.getItem('styleup_users');
      if (storedUsers) {
        const users = JSON.parse(storedUsers);
        const updatedUsers = users.map((u: any) => 
          u.id === userId ? { ...u, ...updates } : u
        );
        localStorage.setItem('styleup_users', JSON.stringify(updatedUsers));
      }
      return { success: true };
    }
  },

  // Delete user
  delete: async (userId: string): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      // TODO: Replace with your PHP endpoint
      const response = await fetch(`${API_BASE_URL}/users/delete.php`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      return await response.json();
    } else {
      // Mock: localStorage
      const storedUsers = localStorage.getItem('styleup_users');
      if (storedUsers) {
        const users = JSON.parse(storedUsers);
        const filteredUsers = users.filter((u: any) => u.id !== userId);
        localStorage.setItem('styleup_users', JSON.stringify(filteredUsers));
      }
      return { success: true };
    }
  },

  // Login
  login: async (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
    if (USE_REAL_API) {
      // TODO: Replace with your PHP endpoint
      const response = await fetch(`${API_BASE_URL}/users/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      return await response.json();
    } else {
      // Mock: localStorage
      const storedUsers = localStorage.getItem('styleup_users');
      const users = storedUsers ? JSON.parse(storedUsers) : [];
      const user = users.find((u: any) => u.email === email && u.password === password);
      
      if (!user) {
        return { success: false, error: 'Invalid credentials' };
      }
      
      const { password: _, ...userWithoutPassword } = user;
      return { success: true, user: userWithoutPassword };
    }
  }
};

// ============================================
// PRODUCT MANAGEMENT API
// ============================================

export const productAPI = {
  // Get all products
  getAll: async (): Promise<any[]> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/products/get-all.php`);
      const data = await response.json();
      return data.products || [];
    } else {
      const stored = localStorage.getItem('styleup_products');
      return stored ? JSON.parse(stored) : [];
    }
  },

  // Add product
  add: async (product: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/products/add.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_products');
      const products = stored ? JSON.parse(stored) : [];
      products.push(product);
      localStorage.setItem('styleup_products', JSON.stringify(products));
      return { success: true };
    }
  },

  // Update product
  update: async (productId: string, updates: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/products/update.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, ...updates })
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_products');
      if (stored) {
        const products = JSON.parse(stored);
        const updated = products.map((p: any) => p.id === productId ? { ...p, ...updates } : p);
        localStorage.setItem('styleup_products', JSON.stringify(updated));
      }
      return { success: true };
    }
  },

  // Delete product
  delete: async (productId: string): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/products/delete.php`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_products');
      if (stored) {
        const products = JSON.parse(stored);
        const filtered = products.filter((p: any) => p.id !== productId);
        localStorage.setItem('styleup_products', JSON.stringify(filtered));
      }
      return { success: true };
    }
  }
};

// ============================================
// ORDER MANAGEMENT API
// ============================================

export const orderAPI = {
  getAll: async (): Promise<any[]> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/orders/get-all.php`);
      const data = await response.json();
      return data.orders || [];
    } else {
      const stored = localStorage.getItem('styleup_orders');
      return stored ? JSON.parse(stored) : [];
    }
  },

  add: async (order: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/orders/add.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_orders');
      const orders = stored ? JSON.parse(stored) : [];
      orders.push(order);
      localStorage.setItem('styleup_orders', JSON.stringify(orders));
      return { success: true };
    }
  },

  update: async (orderId: string, updates: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/orders/update.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, ...updates })
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_orders');
      if (stored) {
        const orders = JSON.parse(stored);
        const updated = orders.map((o: any) => o.id === orderId ? { ...o, ...updates } : o);
        localStorage.setItem('styleup_orders', JSON.stringify(updated));
      }
      return { success: true };
    }
  }
};

// ============================================
// SUPPLIER MANAGEMENT API
// ============================================

export const supplierAPI = {
  getAll: async (): Promise<any[]> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/suppliers/get-all.php`);
      const data = await response.json();
      return data.suppliers || [];
    } else {
      const stored = localStorage.getItem('styleup_suppliers');
      return stored ? JSON.parse(stored) : [];
    }
  },

  add: async (supplier: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/suppliers/add.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplier)
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_suppliers');
      const suppliers = stored ? JSON.parse(stored) : [];
      suppliers.push(supplier);
      localStorage.setItem('styleup_suppliers', JSON.stringify(suppliers));
      return { success: true };
    }
  },

  update: async (supplierId: string, updates: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/suppliers/update.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId, ...updates })
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_suppliers');
      if (stored) {
        const suppliers = JSON.parse(stored);
        const updated = suppliers.map((s: any) => s.id === supplierId ? { ...s, ...updates } : s);
        localStorage.setItem('styleup_suppliers', JSON.stringify(updated));
      }
      return { success: true };
    }
  },

  delete: async (supplierId: string): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/suppliers/delete.php`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId })
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_suppliers');
      if (stored) {
        const suppliers = JSON.parse(stored);
        const filtered = suppliers.filter((s: any) => s.id !== supplierId);
        localStorage.setItem('styleup_suppliers', JSON.stringify(filtered));
      }
      return { success: true };
    }
  }
};

// ============================================
// ADMIN API
// ============================================

export const adminAPI = {
  login: async (email: string, password: string): Promise<{ success: boolean; admin?: any; error?: string }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/admin/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      return await response.json();
    } else {
      // Mock admin login
      if (email === 'admin@styleup.com' && password === 'admin123') {
        return {
          success: true,
          admin: {
            id: 'admin_1',
            name: 'Admin',
            email: 'admin@styleup.com',
            role: 'admin'
          }
        };
      }
      return { success: false, error: 'Invalid credentials' };
    }
  }
};

// ============================================
// ACTIVITY LOGS API
// ============================================

export const activityAPI = {
  log: async (activity: any): Promise<{ success: boolean }> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/activity/log.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activity)
      });
      return await response.json();
    } else {
      const stored = localStorage.getItem('styleup_activity_logs');
      const logs = stored ? JSON.parse(stored) : [];
      logs.push({ ...activity, timestamp: new Date().toISOString() });
      localStorage.setItem('styleup_activity_logs', JSON.stringify(logs));
      return { success: true };
    }
  },

  getAll: async (): Promise<any[]> => {
    if (USE_REAL_API) {
      const response = await fetch(`${API_BASE_URL}/activity/get-all.php`);
      const data = await response.json();
      return data.logs || [];
    } else {
      const stored = localStorage.getItem('styleup_activity_logs');
      return stored ? JSON.parse(stored) : [];
    }
  }
};
