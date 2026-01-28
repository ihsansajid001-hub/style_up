/**
 * REAL ORDER MANAGEMENT
 * Uses localStorage now, ready for database integration
 * NO MOCK DATA - Only real user orders
 */

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    size?: string;
    color?: string;
  }[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    zipCode: string;
    phone: string;
  };
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = 'styleup_user_orders'; // Changed to avoid conflict with admin orders

// Get all orders for a specific user
export function getUserOrders(userId: string): Order[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  const allOrders: Order[] = stored ? JSON.parse(stored) : [];
  
  return allOrders
    .filter(order => order.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// Get single order by ID
export function getOrderById(orderId: string): Order | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  const allOrders: Order[] = stored ? JSON.parse(stored) : [];
  
  return allOrders.find(order => order.id === orderId) || null;
}

// Get order by tracking number
export function getOrderByTracking(trackingNumber: string): Order | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  const allOrders: Order[] = stored ? JSON.parse(stored) : [];
  
  return allOrders.find(order => 
    order.trackingNumber === trackingNumber || order.orderNumber === trackingNumber
  ) || null;
}

// Create new order (called when user places order)
export function createOrder(order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>): Order {
  const stored = localStorage.getItem(STORAGE_KEY);
  const allOrders: Order[] = stored ? JSON.parse(stored) : [];
  
  const newOrder: Order = {
    ...order,
    id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    orderNumber: `ORD${Date.now().toString().slice(-8)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  allOrders.push(newOrder);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allOrders));
  
  // Trigger event for real-time updates
  window.dispatchEvent(new CustomEvent('orderCreated', { detail: newOrder }));
  
  return newOrder;
}

// Update order status
export function updateOrderStatus(orderId: string, status: Order['status']): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return;
  
  const allOrders: Order[] = JSON.parse(stored);
  const updatedOrders = allOrders.map(order => 
    order.id === orderId 
      ? { ...order, status, updatedAt: new Date().toISOString() }
      : order
  );
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));
  
  // Trigger event for real-time updates
  window.dispatchEvent(new CustomEvent('orderUpdated', { detail: { orderId, status } }));
}

// Get status color helper
export function getStatusColor(status: Order['status']): string {
  const colors = {
    pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
    processing: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    shipped: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    delivered: 'bg-green-500/10 text-green-600 border-green-500/20',
    cancelled: 'bg-red-500/10 text-red-600 border-red-500/20'
  };
  return colors[status];
}

// Get payment status color helper
export function getPaymentStatusColor(status: Order['paymentStatus']): string {
  const colors = {
    pending: 'text-yellow-600',
    paid: 'text-green-600',
    failed: 'text-red-600'
  };
  return colors[status];
}