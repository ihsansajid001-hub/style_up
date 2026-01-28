import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Check, Trash2, Package, ShoppingBag, AlertCircle, Gift, User, Store } from 'lucide-react';
import { 
  getNotifications, 
  getUnreadCount, 
  markAsRead, 
  markAllAsRead, 
  deleteNotification,
  Notification 
} from '../../lib/notification-service';
import { useAdminAuth } from '../../lib/admin-auth-context';

export function AdminNotifications() {
  const { admin } = useAdminAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (!admin) return;
    
    loadNotifications();

    // Listen for real-time updates
    const handleNewNotification = () => loadNotifications();
    const handleNotificationsUpdated = () => loadNotifications();

    window.addEventListener('newNotification', handleNewNotification);
    window.addEventListener('notificationsUpdated', handleNotificationsUpdated);

    return () => {
      window.removeEventListener('newNotification', handleNewNotification);
      window.removeEventListener('notificationsUpdated', handleNotificationsUpdated);
    };
  }, [admin?.id, filter]);

  const loadNotifications = () => {
    if (!admin) return;
    const allNotifs = getNotifications(admin.id, 'admin');
    const unread = getUnreadCount(admin.id, 'admin');
    
    if (filter === 'unread') {
      setNotifications(allNotifs.filter(n => !n.read));
    } else {
      setNotifications(allNotifs);
    }
    
    setUnreadCount(unread);
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId);
    loadNotifications();
  };

  const handleMarkAllAsRead = () => {
    if (!admin) return;
    markAllAsRead(admin.id, 'admin');
    loadNotifications();
  };

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId);
    loadNotifications();
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'order':
        return <Package className="w-5 h-5" />;
      case 'product':
        return <ShoppingBag className="w-5 h-5" />;
      case 'offer':
        return <Gift className="w-5 h-5" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5" />;
      case 'user':
        return <User className="w-5 h-5" />;
      case 'supplier':
        return <Store className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (!admin) return null;

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h3 
            className="text-2xl text-foreground"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Notifications
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-border">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'all'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          All
          {filter === 'all' && (
            <motion.div
              layoutId="filterTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
            />
          )}
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 text-sm font-medium transition-colors relative ${
            filter === 'unread'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          Unread
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
              {unreadCount}
            </span>
          )}
          {filter === 'unread' && (
            <motion.div
              layoutId="filterTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
            />
          )}
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p 
              className="text-muted-foreground"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-card border rounded-lg p-4 transition-all hover:shadow-md ${
                !notification.read ? 'border-primary/50 bg-primary/5' : 'border-border'
              }`}
            >
              <div className="flex items-start space-x-4">
                {/* Icon */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  notification.type === 'warning' 
                    ? 'bg-red-100 text-red-600' 
                    : notification.type === 'offer'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-primary/10 text-primary'
                }`}>
                  {getNotificationIcon(notification.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 
                      className={`text-base ${
                        !notification.read ? 'text-foreground font-semibold' : 'text-foreground font-medium'
                      }`}
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {notification.title}
                    </h4>
                    {!notification.read && (
                      <div className="flex-shrink-0 w-2.5 h-2.5 bg-primary rounded-full mt-1.5" />
                    )}
                  </div>
                  
                  <p 
                    className="text-sm text-muted-foreground mb-3"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {notification.message}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span 
                      className="text-xs text-muted-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      {formatTimestamp(notification.timestamp)}
                    </span>
                    
                    <div className="flex items-center space-x-2">
                      {!notification.read && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="flex items-center space-x-1 px-3 py-1 text-xs text-primary hover:bg-primary/10 rounded transition-colors"
                          title="Mark as read"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark as read</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="flex items-center space-x-1 px-3 py-1 text-xs text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
