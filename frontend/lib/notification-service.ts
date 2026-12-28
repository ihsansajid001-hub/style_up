import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { API_URL } from './config';
import { serverDate } from './dates';

export interface Notification {
  id: string;
  type: 'order' | 'product' | 'user' | 'supplier' | 'system' | 'offer' | 'warning';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

type Recipient = 'user' | 'admin';

const REFRESH_EVERY = 60 * 1000;

const ENDPOINTS = {
  user: { list: '/notifications/get-user-notifications.php', markAll: '/notifications/mark-all-as-read.php', mark: '/notifications/mark-as-read.php', method: 'POST' },
  admin: { list: '/admin/notifications/get-all.php', markAll: '/admin/notifications/mark-as-read.php', mark: '/admin/notifications/mark-as-read.php', method: 'PUT' },
};

export function toNotification(row: any): Notification {
  const kind: string = row.notification_type;
  const type = /REJECTED|DELETED/.test(kind) ? 'warning'
    : /ORDER|TRACKING/.test(kind) ? 'order'
    : /PRODUCT/.test(kind) ? 'product'
    : /SUPPLIER/.test(kind) ? 'supplier'
    : /USER/.test(kind) ? 'user'
    : 'system';
  return {
    id: String(row.notification_id),
    type,
    // Older notifications have no title, NEW_USER_REGISTRATION becomes New user registration
    title: row.title || kind.charAt(0) + kind.slice(1).toLowerCase().replace(/_/g, ' '),
    message: row.message,
    timestamp: serverDate(row.created_at),
    read: Number(row.is_read) === 1,
  };
}

async function request(recipient: Recipient, endpoint: string, method = 'GET', body?: object) {
  const { token } = JSON.parse(localStorage.getItem(`styleup_${recipient}_auth`) || '{}');
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    ...(body && { body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (!data.success) throw new Error(data.message || 'Failed to load notifications');
  return data.data;
}

// Notifications of the signed-in customer or admin, recipientId is empty when nobody is signed in
export function useNotifications(recipient: Recipient, recipientId?: string) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const load = useCallback(async () => {
    if (!recipientId) {
      setNotifications([]);
      return;
    }
    const data = await request(recipient, ENDPOINTS[recipient].list);
    setNotifications(data.notifications.map(toNotification));
  }, [recipient, recipientId]);

  useEffect(() => {
    const refresh = () => load().catch(error => console.error('Failed to load notifications:', error));
    refresh();
    const timer = setInterval(refresh, REFRESH_EVERY);
    return () => clearInterval(timer);
  }, [load]);

  const change = async (endpoint: string, method: string, body?: object) => {
    try {
      await request(recipient, endpoint, method, body);
      await load();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update notifications');
    }
  };

  const { mark, markAll, method } = ENDPOINTS[recipient];
  return {
    notifications,
    unreadCount: notifications.filter(notification => !notification.read).length,
    markAsRead: (id: string) => change(mark, method, { notification_id: id }),
    markAllAsRead: () => change(markAll, method, {}),
    deleteNotification: (id: string) => change('/notifications/delete.php', 'DELETE', { notification_id: id }),
  };
}
