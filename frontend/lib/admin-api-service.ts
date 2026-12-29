// Admin API Service - Connects to real backend database
import { productSyncService } from './product-sync-service';
import type { Order } from './data-store';
import { toOrder } from './order-mapper';
import { API_URL } from './config';

const API_BASE_URL = API_URL;

// Get admin token from localStorage
const getAdminToken = (): string | null => {
  const adminAuth = localStorage.getItem('styleup_admin_auth');
  if (adminAuth) {
    try {
      const parsed = JSON.parse(adminAuth);
      return parsed.token || null;
    } catch {
      return null;
    }
  }
  return null;
};

// API request helper with admin auth
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAdminToken();
  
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
// USER MANAGEMENT APIs
// ============================================

export const getAllUsers = async () => {
  const response = await apiRequest('/admin/users/get-all.php');
  return response.data;
};

export const updateUser = async (userId: string, userData: any) => {
  const response = await apiRequest('/admin/users/update.php', {
    method: 'PUT',
    body: JSON.stringify({ id: userId, ...userData }),
  });
  return response.data;
};

export const deleteUser = async (userId: string) => {
  const response = await apiRequest(`/admin/users/delete.php?id=${userId}`, {
    method: 'DELETE',
  });
  return response.data;
};

// ============================================
// PRODUCT MANAGEMENT APIs
// ============================================

export const getAllProducts = async () => {
  const response = await apiRequest('/admin/products/get-all.php');
  return response.data;
};

export const createProduct = async (productData: any) => {
  const response = await apiRequest('/admin/products/create.php', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
  return response.data;
};

export const updateProduct = async (productId: string, productData: any) => {
  const response = await apiRequest('/admin/products/update.php', {
    method: 'PUT',
    body: JSON.stringify({ id: productId, ...productData }),
  });
  
  // Notify sync service
  productSyncService.notifyProductUpdated({ id: productId, ...productData });
  
  return response.data;
};

export const deleteProduct = async (productId: string, reason?: string) => {
  const response = await apiRequest(`/admin/products/delete.php`, {
    method: 'POST',
    body: JSON.stringify({
      id: productId,
      reason: reason || 'No reason provided'
    }),
  });
  
  // Notify sync service
  productSyncService.notifyProductDeleted(productId);
  
  return response.data;
};

// Get pending products for approval
export const getPendingProducts = async () => {
  const response = await apiRequest('/admin/products/get-pending.php');
  return response.data;
};

// Approve product
export const approveProduct = async (productId: number) => {
  const response = await apiRequest('/admin/products/approve.php', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
  
  // Notify sync service
  productSyncService.notifyProductApproved(productId.toString());
  
  return response.data;
};

// Reject product
export const rejectProduct = async (productId: number, reason?: string) => {
  const response = await apiRequest('/admin/products/reject.php', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, reason }),
  });
  
  // Notify sync service
  productSyncService.notifyProductRejected(productId.toString());
  
  return response.data;
};

// Get product analytics
export const getProductAnalytics = async (productId: string) => {
  const response = await apiRequest(`/admin/products/get-analytics.php?product_id=${productId}`);
  return response.data;
};
// ============================================
// SUPPLIER MANAGEMENT APIs
// ============================================

export const getAllSuppliers = async () => {
  const response = await apiRequest('/admin/suppliers/get-all.php');
  return response.data;
};

export const createSupplier = async (supplierData: any) => {
  const response = await apiRequest('/admin/suppliers/create.php', {
    method: 'POST',
    body: JSON.stringify(supplierData),
  });
  return response.data;
};

export const updateSupplier = async (supplierId: string, supplierData: any) => {
  const response = await apiRequest('/admin/suppliers/update.php', {
    method: 'PUT',
    body: JSON.stringify({ id: supplierId, ...supplierData }),
  });
  return response.data;
};

export const deleteSupplier = async (supplierId: string) => {
  const response = await apiRequest(`/admin/suppliers/delete.php?id=${supplierId}`, {
    method: 'DELETE',
  });
  return response.data;
};

export const approveSupplier = async (supplierId: string) => {
  const response = await apiRequest('/admin/suppliers/approve.php', {
    method: 'POST',
    body: JSON.stringify({ supplierId }),
  });
  return response.data;
};

export const rejectSupplier = async (supplierId: string) => {
  const response = await apiRequest('/admin/suppliers/reject.php', {
    method: 'POST',
    body: JSON.stringify({ supplierId }),
  });
  return response.data;
};

// ============================================
// ORDER MANAGEMENT APIs
// ============================================

export const getAllOrders = async (): Promise<Order[]> => {
  const response = await apiRequest('/orders/get-all.php');

  return response.data.orders.map(toOrder);
};

export const updateOrderStatus = async (orderId: string, status: string) => {
  const response = await apiRequest('/orders/update-status.php', {
    method: 'PUT',
    body: JSON.stringify({ order_id: orderId, status }),
  });
  return response.data;
};

// Pays the order back through Stripe
export const refundOrder = async (orderId: string, reason: string) => {
  const response = await apiRequest('/admin/orders/refund.php', {
    method: 'POST',
    body: JSON.stringify({ order_id: orderId, reason }),
  });
  return response.data;
};

export const deleteOrder = async (orderId: string) => {
  const response = await apiRequest(`/admin/orders/delete.php?id=${orderId}`, {
    method: 'DELETE',
  });
  return response.data;
};

// ============================================
// CATEGORY MANAGEMENT APIs
// ============================================

export const getAllCategories = async () => {
  const response = await apiRequest('/categories/get-all.php');
  return response.data;
};

// ============================================
// ANALYTICS APIs
// ============================================

export const getAnalytics = async (days: number) => {
  const response = await apiRequest(`/admin/analytics/get-stats.php?days=${days}`);
  return response.data;
};

// ============================================
// ACTIVITY LOGS APIs
// ============================================

export const getActivityLogs = async () => {
  const response = await apiRequest('/admin/activity-logs/get-all.php?limit=1000');
  return response.data;
};

export const createActivityLog = async (logData: any) => {
  const response = await apiRequest('/admin/activity-logs/create.php', {
    method: 'POST',
    body: JSON.stringify(logData),
  });
  return response.data;
};
