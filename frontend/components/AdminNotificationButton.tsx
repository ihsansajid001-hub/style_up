import { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, Trash2, Package, ShoppingBag, AlertCircle, Gift } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  getNotifications, 
  getUnreadCount, 
  markAsRead, 
  markAllAsRead, 
  deleteNotification,
  Notification 
} from '../lib/notification-service';
import { useAdminAuth } from '../lib/admin-auth-context';

export function AdminNotificationButton() {
  const { admin } = useAdminAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load notifications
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
  }, [admin?.id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const loadNotifications = () => {
    if (!admin) return;
    const notifs = getNotifications(admin.id, 'admin');
    const unread = getUnreadCount(admin.id, 'admin');
    setNotifications(notifs);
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
        return <Package className="w-4 h-4" />;
      case 'product':
        return <ShoppingBag className="w-4 h-4" />;
      case 'offer':
        return <Gift className="w-4 h-4" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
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

  // Don't render if admin is not logged in
  if (!admin) {
    return null;
  }

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      {/* Notification Bell Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 text-foreground hover:text-primary hover:bg-secondary/50 rounded-full transition-colors border border-transparent hover:border-border"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Admin Notifications"
        title="Admin Notifications"
      >
        <Bell className="w-5 h-5" strokeWidth={2} />
        
        {/* Unread Badge */}
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-md"
            style={{ fontSize: '10px' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Notification Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-card border border-border rounded-lg shadow-xl overflow-hidden z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/20">
              <h3 
                className="text-lg text-foreground font-medium"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Admin Notifications
              </h3>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    className="text-xs text-primary hover:text-primary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p 
                    className="text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    No notifications yet
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`px-4 py-3 hover:bg-secondary/30 transition-colors ${
                        !notification.read ? 'bg-primary/5' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        {/* Icon */}
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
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
                          <div className="flex items-start justify-between gap-2">
                            <p 
                              className={`text-sm ${
                                !notification.read ? 'text-foreground font-medium' : 'text-foreground'
                              }`}
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full mt-1.5" />
                            )}
                          </div>
                          
                          <p 
                            className="text-xs text-muted-foreground mt-1 line-clamp-2"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between mt-2">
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
                                  className="text-primary hover:text-primary/80 transition-colors"
                                  title="Mark as read"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(notification.id)}
                                className="text-muted-foreground hover:text-red-500 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer - View All (if needed) */}
            {notifications.length > 0 && (
              <div className="px-4 py-3 border-t border-border bg-secondary/20 text-center">
                <button
                  className="text-sm text-primary hover:text-primary/80 transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  onClick={() => {
                    setIsOpen(false);
                    // Navigate to notifications page if you want to create one
                  }}
                >
                  View All Notifications
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}