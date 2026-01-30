import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Download, RefreshCw, LogIn, LogOut, UserPlus, Edit, ShoppingCart, Package, Calendar, User as UserIcon } from 'lucide-react';
import { 
  getActivityLogs, 
  getLogsByAccountType, 
  getLogsByAction, 
  getLogsByDateRange,
  searchLogs,
  formatAction,
  formatTimestamp,
  ActivityLog 
} from '../../lib/activity-logger';
import { toast } from 'sonner';

export function ActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAccountType, setFilterAccountType] = useState<'all' | 'user' | 'supplier' | 'admin'>('all');
  const [filterAction, setFilterAction] = useState<'all' | ActivityLog['action']>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  // Load logs on mount
  useEffect(() => {
    loadLogs();
  }, []);

  // Apply filters whenever they change
  useEffect(() => {
    applyFilters();
  }, [logs, searchQuery, filterAccountType, filterAction, dateFilter]);

  const loadLogs = () => {
    const allLogs = getActivityLogs();
    setLogs(allLogs);
  };

  const applyFilters = () => {
    let filtered = [...logs];

    // Search filter
    if (searchQuery) {
      filtered = searchLogs(searchQuery);
    }

    // Account type filter
    if (filterAccountType !== 'all') {
      filtered = filtered.filter(log => log.accountType === filterAccountType);
    }

    // Action filter
    if (filterAction !== 'all') {
      filtered = filtered.filter(log => log.action === filterAction);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      let startDate = new Date();

      switch (dateFilter) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
      }

      filtered = getLogsByDateRange(startDate, now).filter(log => {
        // Also apply other filters
        const matchesSearch = !searchQuery || (
          log.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          log.userEmail?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        const matchesAccountType = filterAccountType === 'all' || log.accountType === filterAccountType;
        const matchesAction = filterAction === 'all' || log.action === filterAction;
        return matchesSearch && matchesAccountType && matchesAction;
      });
    }

    setFilteredLogs(filtered);
  };

  const handleExport = () => {
    // Export logs as CSV
    const headers = ['Timestamp', 'Account Type', 'User', 'Email', 'Action', 'Details', 'IP Address', 'Device'];
    const rows = filteredLogs.map(log => [
      new Date(log.timestamp).toLocaleString(),
      log.accountType || 'Unknown',
      log.userName || 'Unknown',
      log.userEmail || 'Unknown',
      log.action.replace(/_/g, ' ').toUpperCase(),
      log.details || '',
      log.ipAddress || '',
      log.device || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const dataBlob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `activity-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Logs exported successfully!');
  };

  const getActionIcon = (action: ActivityLog['action']) => {
    const iconMap = {
      login: LogIn,
      logout: LogOut,
      register: UserPlus,
      profile_update: Edit,
      password_change: Edit,
      order_placed: ShoppingCart,
      product_added: Package,
      product_updated: Edit,
      product_deleted: Package,
    };
    const Icon = iconMap[action] || UserIcon;
    return <Icon className="w-4 h-4" />;
  };

  const getActionColor = (action: ActivityLog['action']) => {
    const colorMap = {
      login: 'text-green-600 bg-green-500/10',
      logout: 'text-gray-600 bg-gray-500/10',
      register: 'text-blue-600 bg-blue-500/10',
      profile_update: 'text-purple-600 bg-purple-500/10',
      password_change: 'text-orange-600 bg-orange-500/10',
      order_placed: 'text-emerald-600 bg-emerald-500/10',
      product_added: 'text-cyan-600 bg-cyan-500/10',
      product_updated: 'text-amber-600 bg-amber-500/10',
      product_deleted: 'text-red-600 bg-red-500/10',
    };
    return colorMap[action] || 'text-gray-600 bg-gray-500/10';
  };

  const getAccountTypeBadge = (accountType: 'user' | 'supplier' | 'admin' | undefined) => {
    if (!accountType) return 'bg-gray-500/10 text-gray-600';
    
    const badgeMap = {
      user: 'bg-blue-500/10 text-blue-600',
      supplier: 'bg-purple-500/10 text-purple-600',
      admin: 'bg-red-500/10 text-red-600',
    };
    return badgeMap[accountType] || 'bg-gray-500/10 text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Activities</p>
          <p className="text-2xl font-semibold text-foreground">{logs.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Logins Today</p>
          <p className="text-2xl font-semibold text-green-600">
            {logs.filter(log => {
              const logDate = new Date(log.timestamp);
              const today = new Date();
              return log.action === 'login' && 
                     logDate.toDateString() === today.toDateString();
            }).length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Users Active</p>
          <p className="text-2xl font-semibold text-blue-600">
            {new Set(logs.filter(l => l.accountType === 'user').map(l => l.userId)).size}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Suppliers Active</p>
          <p className="text-2xl font-semibold text-purple-600">
            {new Set(logs.filter(l => l.accountType === 'supplier').map(l => l.userId)).size}
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, email, or action..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterAccountType}
            onChange={(e) => setFilterAccountType(e.target.value as any)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Types</option>
            <option value="user">Customers</option>
            <option value="supplier">Suppliers</option>
            <option value="admin">Admins</option>
          </select>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value as any)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Actions</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="register">Register</option>
            <option value="profile_update">Profile Update</option>
            <option value="order_placed">Order Placed</option>
          </select>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
          <button
            onClick={loadLogs}
            className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            onClick={handleExport}
            className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            title="Export Logs"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Activity Logs Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>User</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Type</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Action</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Details</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>IP Address</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No activity logs found
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-foreground font-medium">{log.userName}</p>
                        <p className="text-sm text-muted-foreground">{log.userEmail}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getAccountTypeBadge(log.accountType)}`}>
                        {log.accountType ? log.accountType.charAt(0).toUpperCase() + log.accountType.slice(1) : 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                        {getActionIcon(log.action)}
                        <span>{formatAction(log.action)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">
                      {log.details || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground font-mono">
                      {log.ipAddress || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {formatTimestamp(log.timestamp)}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Info */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredLogs.length} of {logs.length} activities
        </p>
      </div>
    </div>
  );
}