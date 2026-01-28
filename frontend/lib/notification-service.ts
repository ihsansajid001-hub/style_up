/**
 * REAL-TIME NOTIFICATION SERVICE
 * Only creates notifications when REAL events happen
 * Works with localStorage now, ready for database
 */

export interface Notification {
  id: string;
  recipientId: string; // User/Supplier/Admin ID
  recipientType: 'user' | 'supplier' | 'admin';
  type: 'order' | 'product' | 'user' | 'supplier' | 'system' | 'offer' | 'warning';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  metadata?: any;
}

const STORAGE_KEY = 'styleup_notifications';

// Get all notifications for a specific recipient
export function getNotifications(recipientId: string, recipientType: 'user' | 'supplier' | 'admin'): Notification[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  const allNotifications: Notification[] = stored ? JSON.parse(stored) : [];
  
  return allNotifications
    .filter(n => n.recipientId === recipientId && n.recipientType === recipientType)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// Get unread count
export function getUnreadCount(recipientId: string, recipientType: 'user' | 'supplier' | 'admin'): number {
  const notifications = getNotifications(recipientId, recipientType);
  return notifications.filter(n => !n.read).length;
}

// Create a new notification
export function createNotification(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>): Notification {
  const stored = localStorage.getItem(STORAGE_KEY);
  const allNotifications: Notification[] = stored ? JSON.parse(stored) : [];
  
  const newNotification: Notification = {
    ...notification,
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  allNotifications.push(newNotification);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
  
  // Trigger real-time event
  window.dispatchEvent(new CustomEvent('newNotification', { 
    detail: newNotification 
  }));
  
  return newNotification;
}

// Mark notification as read
export function markAsRead(notificationId: string): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return;
  
  const allNotifications: Notification[] = JSON.parse(stored);
  const updated = allNotifications.map(n => 
    n.id === notificationId ? { ...n, read: true } : n
  );
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  
  // Trigger update event
  window.dispatchEvent(new Event('notificationsUpdated'));
}

// Mark all as read for a user
export function markAllAsRead(recipientId: string, recipientType: 'user' | 'supplier' | 'admin'): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return;
  
  const allNotifications: Notification[] = JSON.parse(stored);
  const updated = allNotifications.map(n => 
    (n.recipientId === recipientId && n.recipientType === recipientType) 
      ? { ...n, read: true } 
      : n
  );
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  
  // Trigger update event
  window.dispatchEvent(new Event('notificationsUpdated'));
}

// Delete notification
export function deleteNotification(notificationId: string): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return;
  
  const allNotifications: Notification[] = JSON.parse(stored);
  const filtered = allNotifications.filter(n => n.id !== notificationId);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  
  // Trigger update event
  window.dispatchEvent(new Event('notificationsUpdated'));
}

// Clear all notifications for a user
export function clearAllNotifications(recipientId: string, recipientType: 'user' | 'supplier' | 'admin'): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return;
  
  const allNotifications: Notification[] = JSON.parse(stored);
  const filtered = allNotifications.filter(n => 
    !(n.recipientId === recipientId && n.recipientType === recipientType)
  );
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  
  // Trigger update event
  window.dispatchEvent(new Event('notificationsUpdated'));
}

// ============================================
// NOTIFICATION TRIGGERS (Called by real events)
// ============================================

// When user places order
export function notifyOrderPlaced(userId: string, orderId: string, total: number): void {
  // Notify user
  createNotification({
    recipientId: userId,
    recipientType: 'user',
    type: 'order',
    title: 'Order Placed Successfully',
    message: `Your order #${orderId} for $${total.toFixed(2)} has been placed and is being processed.`,
    actionUrl: `/orders/${orderId}`,
    metadata: { orderId, total }
  });
  
  // Notify all admins
  notifyAllAdmins({
    type: 'order',
    title: 'New Order Received',
    message: `New order #${orderId} for $${total.toFixed(2)} received.`,
    actionUrl: `/orders/${orderId}`,
    metadata: { orderId, total }
  });
}

// When order status changes
export function notifyOrderStatusChange(userId: string, orderId: string, newStatus: string): void {
  createNotification({
    recipientId: userId,
    recipientType: 'user',
    type: 'order',
    title: 'Order Status Updated',
    message: `Your order #${orderId} is now ${newStatus}.`,
    actionUrl: `/orders/${orderId}`,
    metadata: { orderId, status: newStatus }
  });
}

// When new product added
export function notifyProductAdded(supplierId: string, productName: string): void {
  // Notify all admins
  notifyAllAdmins({
    type: 'product',
    title: 'New Product Added',
    message: `Supplier added new product: ${productName}`,
    metadata: { supplierId, productName }
  });
}

// When new user registers
export function notifyUserRegistered(userName: string, accountType: 'user' | 'supplier'): void {
  notifyAllAdmins({
    type: 'user',
    title: `New ${accountType === 'supplier' ? 'Supplier' : 'Customer'} Registered`,
    message: `${userName} just registered as a ${accountType}.`,
    metadata: { userName, accountType }
  });
}

// Admin sends message to user
export function notifyUserMessage(userId: string, title: string, message: string): void {
  createNotification({
    recipientId: userId,
    recipientType: 'user',
    type: 'system',
    title,
    message,
    metadata: { from: 'admin' }
  });
}

// Admin sends message to supplier
export function notifySupplierMessage(supplierId: string, title: string, message: string): void {
  createNotification({
    recipientId: supplierId,
    recipientType: 'supplier',
    type: 'system',
    title,
    message,
    metadata: { from: 'admin' }
  });
}

// Admin sends warning to supplier
export function notifySupplierWarning(supplierId: string, reason: string): void {
  createNotification({
    recipientId: supplierId,
    recipientType: 'supplier',
    type: 'warning',
    title: '⚠️ Warning from Admin',
    message: reason,
    metadata: { from: 'admin', severity: 'warning' }
  });
}

// Send offer notification to all users
export function notifyAllUsers(title: string, message: string): void {
  const storedUsers = localStorage.getItem('styleup_users');
  if (!storedUsers) return;
  
  const users = JSON.parse(storedUsers);
  const customerUsers = users.filter((u: any) => u.accountType === 'user');
  
  customerUsers.forEach((user: any) => {
    createNotification({
      recipientId: user.id,
      recipientType: 'user',
      type: 'offer',
      title,
      message,
      metadata: { from: 'admin', broadcast: true }
    });
  });
}

// Helper: Notify all admins
function notifyAllAdmins(notification: Omit<Notification, 'id' | 'timestamp' | 'read' | 'recipientId' | 'recipientType'>): void {
  // For now, use a default admin ID. When you connect to database, loop through all admin IDs
  const adminId = 'admin_1';
  
  createNotification({
    ...notification,
    recipientId: adminId,
    recipientType: 'admin'
  });
}
