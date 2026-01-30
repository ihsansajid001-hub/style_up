// Activity Logger for tracking user and supplier login/logout activities

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  accountType?: 'user' | 'supplier' | 'admin';
  action: 'login' | 'logout' | 'register' | 'profile_update' | 'password_change' | 'order_placed' | 'product_added' | 'product_updated' | 'product_deleted';
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
}

const ACTIVITY_LOG_KEY = 'activity_logs';

// Get all activity logs
export function getActivityLogs(): ActivityLog[] {
  try {
    const logs = localStorage.getItem(ACTIVITY_LOG_KEY);
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    console.error('Error reading activity logs:', error);
    return [];
  }
}

// Add a new activity log
export function logActivity(log: Omit<ActivityLog, 'id' | 'timestamp'>): void {
  try {
    const logs = getActivityLogs();
    const newLog: ActivityLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      ipAddress: getMockIPAddress(),
      userAgent: navigator.userAgent,
    };
    
    logs.unshift(newLog); // Add to beginning (most recent first)
    
    // Keep only last 1000 logs to prevent localStorage overflow
    const trimmedLogs = logs.slice(0, 1000);
    
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(trimmedLogs));
  } catch (error) {
    console.error('Error logging activity:', error);
  }
}

// Get logs for a specific user
export function getUserActivityLogs(userId: string): ActivityLog[] {
  return getActivityLogs().filter(log => log.userId === userId);
}

// Get logs by account type
export function getLogsByAccountType(accountType: 'user' | 'supplier' | 'admin'): ActivityLog[] {
  return getActivityLogs().filter(log => log.accountType === accountType);
}

// Get logs by action type
export function getLogsByAction(action: ActivityLog['action']): ActivityLog[] {
  return getActivityLogs().filter(log => log.action === action);
}

// Get logs within a date range
export function getLogsByDateRange(startDate: Date, endDate: Date): ActivityLog[] {
  return getActivityLogs().filter(log => {
    const logDate = new Date(log.timestamp);
    return logDate >= startDate && logDate <= endDate;
  });
}

// Search logs
export function searchLogs(query: string): ActivityLog[] {
  const lowerQuery = query.toLowerCase();
  return getActivityLogs().filter(log => 
    log.userName.toLowerCase().includes(lowerQuery) ||
    log.userEmail.toLowerCase().includes(lowerQuery) ||
    log.action.toLowerCase().includes(lowerQuery) ||
    log.details?.toLowerCase().includes(lowerQuery)
  );
}

// Clear all logs (admin only)
export function clearActivityLogs(): void {
  localStorage.removeItem(ACTIVITY_LOG_KEY);
}

// Mock IP address for demo purposes
function getMockIPAddress(): string {
  return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

// Format action for display
export function formatAction(action: ActivityLog['action']): string {
  const actionMap: Record<ActivityLog['action'], string> = {
    login: 'Logged In',
    logout: 'Logged Out',
    register: 'Registered',
    profile_update: 'Updated Profile',
    password_change: 'Changed Password',
    order_placed: 'Placed Order',
    product_added: 'Added Product',
    product_updated: 'Updated Product',
    product_deleted: 'Deleted Product',
  };
  return actionMap[action] || action;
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
