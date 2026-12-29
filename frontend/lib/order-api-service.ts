import { API_URL } from './config';


// Helper function to get auth token
function getAuthToken(): string | null {
  const storedAuth = localStorage.getItem('styleup_user_auth');
  if (storedAuth) {
    try {
      const { token } = JSON.parse(storedAuth);
      return token;
    } catch (error) {
      console.error('Failed to parse auth token:', error);
      return null;
    }
  }
  return null;
}

// Helper function for API requests
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = getAuthToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Check content type before parsing
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    console.error('Non-JSON response received:', text);
    throw new Error('Server returned an invalid response. Please check the server logs.');
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

// Create order
export async function createOrder(orderData: {
  items: Array<{
    product_id: number;
    quantity: number;
  }>;
  address_id?: number;
  address?: {
    address_line: string;
    city: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  shipping_method?: string;
  payment_method: 'STRIPE' | 'CASH_ON_DELIVERY';
  // Only without an account
  guest?: { name: string; email: string; phone?: string };
}) {
  return apiRequest('/orders/create.php', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

// The ways to pay that work right now
export async function getPaymentMethods(): Promise<{ stripe: boolean; cash_on_delivery: boolean }> {
  return (await apiRequest('/payment/methods.php')).data;
}

export interface PaymentResult {
  order_number: string;
  status: string;
  total_amount: string;
  payment_status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  is_guest: boolean;
}

// Remembers the open payment page, so it can be closed when the customer comes back without paying
export const OPEN_PAYMENT = 'styleup_open_payment';

// Asks the server, and the server asks Stripe, whether a payment went through
export async function confirmPayment(sessionId: string): Promise<PaymentResult> {
  return (await apiRequest('/payment/confirm.php', { method: 'POST', body: JSON.stringify({ session_id: sessionId }) })).data;
}

export async function cancelPayment(sessionId: string): Promise<PaymentResult> {
  return (await apiRequest('/payment/cancel.php', { method: 'POST', body: JSON.stringify({ session_id: sessionId }) })).data;
}

// Finds an order without an account
export async function lookupOrder(orderNumber: string, email: string) {
  return (await apiRequest('/orders/lookup.php', { method: 'POST', body: JSON.stringify({ order_number: orderNumber, email }) })).data;
}

// Get customer orders
export async function getCustomerOrders() {
  return apiRequest('/orders/get-customer-orders.php', {
    method: 'GET',
  });
}

// Get supplier orders
export async function getSupplierOrders() {
  return apiRequest('/orders/get-supplier-orders.php', {
    method: 'GET',
  });
}

// Update order status (supplier only)
export async function updateOrderStatus(orderId: number, status: string, comment?: string) {
  return apiRequest('/orders/update-status.php', {
    method: 'PUT',
    body: JSON.stringify({
      order_id: orderId,
      status: status,
      ...(comment && { comment }),
    }),
  });
}

// Get user notifications
export async function getUserNotifications() {
  return apiRequest('/notifications/get-user-notifications.php', {
    method: 'GET',
  });
}

// Mark notification as read
export async function markNotificationAsRead(notificationId?: number) {
  const endpoint = notificationId ? 'mark-as-read' : 'mark-all-as-read';
  return apiRequest(`/notifications/${endpoint}.php`, {
    method: 'POST',
    body: JSON.stringify(notificationId ? { notification_id: notificationId } : {}),
  });
}
