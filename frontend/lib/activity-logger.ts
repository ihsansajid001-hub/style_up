// Shows the activity log the backend keeps in the activity_logs table
import { getActivityLogs as fetchActivityLogs } from './admin-api-service';
import { serverDate } from './dates';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  accountType: 'user' | 'supplier' | 'admin';
  action: string; // For example login, logout or product_created
  timestamp: string;
  details: string;
}

// CUSTOMER_LOGIN, SUPPLIER_LOGIN and ADMIN_LOGIN are all shown as a login
export function toActivityLog(row: any): ActivityLog {
  const accountType = row.admin_id ? 'admin' : row.supplier_name ? 'supplier' : 'user';
  const email = row.admin_email || row.user_email || '';
  return {
    id: String(row.log_id),
    userId: `${accountType}-${row.admin_id || row.user_id}`,
    userName: row.admin_name || row.supplier_name || row.customer_name || email || 'Deleted account',
    userEmail: email,
    accountType,
    action: row.action_type.toLowerCase().replace(/^(admin|customer|supplier)_(login|logout)$/, '$2'),
    timestamp: serverDate(row.timestamp),
    details: row.description || '',
  };
}

export async function getActivityLogs(): Promise<ActivityLog[]> {
  const data = await fetchActivityLogs();
  return data.logs.map(toActivityLog);
}

// Format action for display, product_created becomes Product Created
export function formatAction(action: string): string {
  return action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

// Format timestamp for display
export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''} ago`;

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
