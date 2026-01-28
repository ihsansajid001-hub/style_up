import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Edit, Trash2, Eye, X, Check, Ban, UserCheck, User as UserIcon, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  accountType: 'user' | 'supplier';
  status: 'active' | 'inactive' | 'suspended';
  joinedAt: string;
  profilePicture?: string;
  phone?: string;
  address?: string;
  totalOrders?: number;
  totalSpent?: number;
}

export function UserManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'user' | 'supplier'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'suspended'>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load users from localStorage (REAL DATA)
  const [users, setUsers] = useState<User[]>([]);

  // Function to load users from localStorage
  const loadUsers = () => {
    const storedUsers = localStorage.getItem('styleup_users');
    if (storedUsers) {
      try {
        const parsedUsers = JSON.parse(storedUsers);
        // Map the stored users to the User interface format
        const formattedUsers = parsedUsers.map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          accountType: u.accountType,
          status: u.status || 'active', // Default to active if not set
          joinedAt: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          phone: u.phone,
          address: u.address,
          totalOrders: u.totalOrders || 0,
          totalSpent: u.totalSpent || 0,
          profilePicture: u.profilePicture
        }));
        setUsers(formattedUsers);
        console.log('✅ Users loaded:', formattedUsers.length, 'users');
      } catch (error) {
        console.error('❌ Error loading users:', error);
        toast.error('Failed to load users');
      }
    } else {
      console.log('⚠️ No users found in localStorage');
      setUsers([]);
    }
  };

  // Manual refresh function
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadUsers();
    toast.success('Users refreshed!');
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Load users on mount and set up real-time listeners
  useEffect(() => {
    // Initial load
    loadUsers();

    // Listen for new user registrations (REAL-TIME)
    const handleUserRegistered = (event: any) => {
      console.log('🔔 NEW USER REGISTERED:', event.detail);
      loadUsers(); // Reload all users
      toast.success(`New ${event.detail.accountType} registered: ${event.detail.name}`, {
        duration: 5000,
      });
    };

    // Listen for storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'styleup_users') {
        console.log('🔄 Users updated in another tab');
        loadUsers();
      }
    };

    window.addEventListener('userRegistered', handleUserRegistered as EventListener);
    window.addEventListener('storage', handleStorageChange);

    // Also reload every 3 seconds as backup
    const interval = setInterval(() => {
      loadUsers();
    }, 3000);

    return () => {
      window.removeEventListener('userRegistered', handleUserRegistered as EventListener);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || user.accountType === filterType;
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleStatusChange = (userId: string, newStatus: 'active' | 'inactive' | 'suspended') => {
    // Update state
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ));
    
    // Update localStorage
    const storedUsers = localStorage.getItem('styleup_users');
    if (storedUsers) {
      const parsedUsers = JSON.parse(storedUsers);
      const updatedUsers = parsedUsers.map((u: any) => 
        u.id === userId ? { ...u, status: newStatus } : u
      );
      localStorage.setItem('styleup_users', JSON.stringify(updatedUsers));
    }
    
    toast.success(`User status updated to ${newStatus}`);
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      // Update state
      setUsers(prev => prev.filter(user => user.id !== userId));
      
      // Update localStorage
      const storedUsers = localStorage.getItem('styleup_users');
      if (storedUsers) {
        const parsedUsers = JSON.parse(storedUsers);
        const updatedUsers = parsedUsers.filter((u: any) => u.id !== userId);
        localStorage.setItem('styleup_users', JSON.stringify(updatedUsers));
      }
      
      toast.success('User deleted successfully');
      setShowViewModal(false);
    }
  };

  const handleEditUser = (updatedUser: User) => {
    // Update state
    setUsers(prev => prev.map(user => 
      user.id === updatedUser.id ? updatedUser : user
    ));
    
    // Update localStorage
    const storedUsers = localStorage.getItem('styleup_users');
    if (storedUsers) {
      const parsedUsers = JSON.parse(storedUsers);
      const updatedUsers = parsedUsers.map((u: any) => 
        u.id === updatedUser.id ? { ...u, ...updatedUser } : u
      );
      localStorage.setItem('styleup_users', JSON.stringify(updatedUsers));
    }
    
    toast.success('User updated successfully');
    setShowEditModal(false);
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-500/10 text-green-600 border-green-500/20',
      inactive: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
      suspended: 'bg-red-500/10 text-red-600 border-red-500/20',
    };
    return colors[status as keyof typeof colors] || colors.inactive;
  };

  return (
    <div className="space-y-6">
      {/* Header with Refresh Button */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Real-time user data • Auto-refreshes every 3 seconds
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
          title="Manually refresh users"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Types</option>
            <option value="user">Customers</option>
            <option value="supplier">Suppliers</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Users</p>
          <p className="text-2xl font-semibold text-foreground">{users.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Customers</p>
          <p className="text-2xl font-semibold text-foreground">{users.filter(u => u.accountType === 'user').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Suppliers</p>
          <p className="text-2xl font-semibold text-foreground">{users.filter(u => u.accountType === 'supplier').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Active</p>
          <p className="text-2xl font-semibold text-green-600">{users.filter(u => u.status === 'active').length}</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>User</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Type</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Status</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Joined</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Orders</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUsers.map((user) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {user.profilePicture ? (
                        <img 
                          src={user.profilePicture} 
                          alt={user.name} 
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="text-foreground font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.accountType === 'supplier' 
                        ? 'bg-purple-500/10 text-purple-600' 
                        : 'bg-blue-500/10 text-blue-600'
                    }`}>
                      {user.accountType === 'supplier' ? 'Supplier' : 'Customer'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(user.status)}`}>
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{user.joinedAt}</td>
                  <td className="px-6 py-4 text-muted-foreground">{user.totalOrders || 0}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowViewModal(true);
                        }}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowEditModal(true);
                        }}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="Edit User"
                      >
                        <Edit className="w-4 h-4 text-muted-foreground" />
                      </button>
                      {user.status === 'active' ? (
                        <button
                          onClick={() => handleStatusChange(user.id, 'suspended')}
                          className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Suspend User"
                        >
                          <Ban className="w-4 h-4 text-red-500" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStatusChange(user.id, 'active')}
                          className="p-2 hover:bg-green-500/10 rounded-lg transition-colors"
                          title="Activate User"
                        >
                          <UserCheck className="w-4 h-4 text-green-500" />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View User Modal */}
      <AnimatePresence>
        {showViewModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowViewModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  User Details
                </h3>
                <button onClick={() => setShowViewModal(false)} className="p-2 hover:bg-secondary rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Name</p>
                    <p className="text-foreground font-medium">{selectedUser.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Email</p>
                    <p className="text-foreground font-medium">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Phone</p>
                    <p className="text-foreground font-medium">{selectedUser.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Account Type</p>
                    <p className="text-foreground font-medium capitalize">{selectedUser.accountType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Status</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(selectedUser.status)}`}>
                      {selectedUser.status.charAt(0).toUpperCase() + selectedUser.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Joined</p>
                    <p className="text-foreground font-medium">{selectedUser.joinedAt}</p>
                  </div>
                </div>

                {selectedUser.accountType === 'user' && (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Address</p>
                      <p className="text-foreground font-medium">{selectedUser.address || 'N/A'}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                        <p className="text-foreground font-medium">{selectedUser.totalOrders || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
                        <p className="text-foreground font-medium">${selectedUser.totalSpent?.toFixed(2) || '0.00'}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-border">
                <button
                  onClick={() => handleDeleteUser(selectedUser.id)}
                  className="px-6 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                >
                  Delete User
                </button>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit User Modal */}
      <AnimatePresence>
        {showEditModal && selectedUser && (
          <EditUserModal
            user={selectedUser}
            onClose={() => setShowEditModal(false)}
            onSave={handleEditUser}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Edit User Modal Component
function EditUserModal({ user, onClose, onSave }: { user: User; onClose: () => void; onSave: (user: User) => void }) {
  const [formData, setFormData] = useState(user);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-2xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Edit User
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-foreground mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-foreground mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-foreground mb-2">Phone</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm text-foreground mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>

          {formData.accountType === 'user' && (
            <div>
              <label className="block text-sm text-foreground mb-2">Address</label>
              <textarea
                value={formData.address || ''}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={3}
              />
            </div>
          )}

          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}