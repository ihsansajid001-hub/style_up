const API_URL = import.meta.env.VITE_API_URL;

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
    price: number;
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
}) {
  return apiRequest('/orders/create.php', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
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
