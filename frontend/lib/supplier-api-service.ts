// Supplier API Service - Real-time data from backend
import { productSyncService } from './product-sync-service';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';

// Get supplier token from localStorage
const getSupplierToken = (): string | null => {
  // Check for user auth (suppliers login through regular auth)
  const userAuth = localStorage.getItem('styleup_user_auth');
  if (userAuth) {
    try {
      const parsed = JSON.parse(userAuth);
      return parsed.token || null;
    } catch {
      return null;
    }
  }
  return null;
};

// API request helper with supplier auth
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getSupplierToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  
  return data;
};

// ============================================
// ORDER MANAGEMENT APIs
// ============================================

export const getSupplierOrders = async () => {
  const response = await apiRequest('/supplier/orders/get-all.php');
  return response.data;
};

export const updateOrderStatus = async (orderId: string, status: string) => {
  const response = await apiRequest('/supplier/orders/update-status.php', {
    method: 'PUT',
    body: JSON.stringify({ orderId, status }),
  });
  return response.data;
};

export const updateTrackingNumber = async (orderId: string, trackingNumber: string, carrier?: string) => {
  const response = await apiRequest('/supplier/orders/update-tracking.php', {
    method: 'PUT',
    body: JSON.stringify({ orderId, trackingNumber, carrier }),
  });
  return response.data;
};

// ============================================
// PRODUCT MANAGEMENT APIs
// ============================================

export const createSupplierProduct = async (productData: any) => {
  const response = await apiRequest('/supplier/products/create.php', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
  
  // Notify sync service
  productSyncService.notifyProductCreated(response.data);
  
  return response.data;
};

export const getSupplierProducts = async () => {
  const response = await apiRequest('/supplier/products/get-all.php');
  return response.data;
};

export const updateSupplierProduct = async (productId: string, productData: any) => {
  const response = await apiRequest('/supplier/products/update.php', {
    method: 'PUT',
    body: JSON.stringify({ id: productId, ...productData }),
  });
  
  // Notify sync service
  productSyncService.notifyProductUpdated({ id: productId, ...productData });
  
  return response.data;
};

export const deleteSupplierProduct = async (productId: string) => {
  const response = await apiRequest('/supplier/products/delete.php', {
    method: 'DELETE',
    body: JSON.stringify({ id: productId }),
  });
  
  // Notify sync service
  productSyncService.notifyProductDeleted(productId);
  
  return response.data;
};

// ============================================
// ANALYTICS APIs
// ============================================

export const getSupplierAnalytics = async () => {
  const response = await apiRequest('/supplier/analytics/get-stats.php');
  return response.data;
};
