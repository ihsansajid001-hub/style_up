import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, Store, Package, DollarSign, Mail, Phone, MapPin, Calendar, Edit, Trash2, User, Star, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { getAllSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../../lib/admin-api-service';

interface Supplier {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  approvalStatus: string;
  totalProducts: number;
  totalEarnings: number;
  joinedAt: string;
  approvedAt?: string;
  profilePicture?: string;
}

export function SupplierManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    email: '',
    password: '',
    phone: ''
  });

  // Load suppliers from backend API
  const loadSuppliers = async () => {
    setLoading(true);
    try {
      const data = await getAllSuppliers();
      setSuppliers(data);
      console.log('✅ Suppliers loaded from database:', data.length, 'suppliers');
    } catch (error: any) {
      console.error('❌ Error loading suppliers:', error);
      toast.error(error.message || 'Failed to load suppliers from database');
    } finally {
      setLoading(false);
    }
  };

  // Load suppliers on mount
  useEffect(() => {
    loadSuppliers();
  }, []);

  const filteredSuppliers = suppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         supplier.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || supplier.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSupplier(formData);
      await loadSuppliers();
      toast.success('Supplier added successfully! They can now login.');
      setShowAddModal(false);
      setFormData({ businessName: '', email: '', password: '', phone: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to add supplier');
    }
  };

  const handleDeleteSupplier = async (supplierId: string) => {
    if (confirm('Are you sure you want to delete this supplier? This will also delete their user account and products.')) {
      try {
        await deleteSupplier(supplierId);
        await loadSuppliers();
        toast.success('Supplier deleted successfully!');
        setViewingSupplier(null);
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete supplier');
      }
    }
  };

  const handleEditSupplier = async (updatedSupplier: Supplier) => {
    try {
      await updateSupplier(updatedSupplier.id, updatedSupplier);
      await loadSuppliers();
      toast.success('Supplier updated successfully!');
      setEditingSupplier(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update supplier');
    }
  };

  const handleToggleStatus = async (supplierId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await updateSupplier(supplierId, { status: newStatus });
      await loadSuppliers();
      toast.success(`Supplier ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`);
      setViewingSupplier(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update supplier status');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-500/10 text-green-600 border-green-500/20',
      inactive: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
    };
    return colors[status as keyof typeof colors] || colors.inactive;
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search suppliers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Suppliers</p>
          <p className="text-2xl font-semibold text-foreground">{suppliers.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Active</p>
          <p className="text-2xl font-semibold text-green-600">{suppliers.filter(s => s.status === 'active').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Inactive</p>
          <p className="text-2xl font-semibold text-gray-600">{suppliers.filter(s => s.status === 'inactive').length}</p>
        </div>
      </div>

      {/* Add Supplier Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          <Plus className="w-5 h-5" />
          <span>Add Supplier</span>
        </button>
      </div>

      {/* Suppliers Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Supplier</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Contact</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Dates</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Products</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Earnings</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>User ID</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Status</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredSuppliers.map((supplier) => (
                <motion.tr
                  key={supplier.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <Store className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-foreground font-medium">{supplier.name}</p>
                        <p className="text-sm text-muted-foreground">{supplier.approvalStatus}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-foreground text-sm">{supplier.email}</p>
                    <p className="text-sm text-muted-foreground">{supplier.phone || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-foreground text-sm">{supplier.joinedAt}</p>
                    <p className="text-sm text-muted-foreground">{supplier.approvedAt || 'Pending'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground font-medium">{supplier.totalProducts || 0}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-foreground font-medium">${(supplier.totalEarnings || 0).toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground font-medium text-xs">{supplier.userId}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(supplier.status)}`}>
                      {supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setViewingSupplier(supplier)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => setEditingSupplier(supplier)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="Edit Supplier"
                      >
                        <Edit className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => handleDeleteSupplier(supplier.id)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="Delete Supplier"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredSuppliers.length === 0 && (
          <div className="text-center py-12">
            <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
            <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              No suppliers found
            </p>
          </div>
        )}
      </div>

      {/* View Supplier Modal */}
      <AnimatePresence>
        {viewingSupplier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingSupplier(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-2xl text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                Supplier Details
              </h3>

              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Store className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-xl text-foreground font-medium">{viewingSupplier.name}</h4>
                    <p className="text-muted-foreground">Approval: {viewingSupplier.approvalStatus}</p>
                    <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(viewingSupplier.status)}`}>
                      {viewingSupplier.status.charAt(0).toUpperCase() + viewingSupplier.status.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <Mail className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Email</p>
                      <p className="text-foreground">{viewingSupplier.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <Phone className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Phone</p>
                      <p className="text-foreground">{viewingSupplier.phone || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <User className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">User ID</p>
                      <p className="text-foreground">{viewingSupplier.userId}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <Calendar className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Joined</p>
                      <p className="text-foreground">{viewingSupplier.joinedAt}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <Calendar className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Approved</p>
                      <p className="text-foreground">{viewingSupplier.approvedAt || 'Pending'}</p>
                    </div>
                  </div>
                </div>

                {/* Business Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <Package className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-semibold text-foreground">{viewingSupplier.totalProducts || 0}</p>
                    <p className="text-sm text-muted-foreground">Products</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-semibold text-foreground">${(viewingSupplier.totalEarnings || 0).toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Earnings</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <User className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-lg font-semibold text-foreground">{viewingSupplier.approvalStatus}</p>
                    <p className="text-sm text-muted-foreground">Approval</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-border">
                <button
                  onClick={() => handleToggleStatus(viewingSupplier.id, viewingSupplier.status)}
                  className={`px-6 py-2 rounded-lg transition-colors ${
                    viewingSupplier.status === 'active' 
                      ? 'bg-gray-600 text-white hover:bg-gray-700' 
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {viewingSupplier.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => setViewingSupplier(null)}
                  className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Supplier Modal */}
      <AnimatePresence>
        {editingSupplier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingSupplier(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-2xl text-foreground mb-6" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                Edit Supplier
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Supplier Name
                    </label>
                    <input
                      type="text"
                      value={editingSupplier.name}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, name: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={editingSupplier.email}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, email: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={editingSupplier.phone || ''}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, phone: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Status
                    </label>
                    <select
                      value={editingSupplier.status}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, status: e.target.value as 'active' | 'inactive' })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-border">
                <button
                  onClick={() => setEditingSupplier(null)}
                  className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleEditSupplier(editingSupplier)}
                  className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Supplier Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl border border-border max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  Add New Supplier
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-secondary rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <form onSubmit={handleAddSupplier} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Enter business name"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="supplier@example.com"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Enter password"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Supplier will use this to login</p>
                </div>

                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="+1234567890"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Add Supplier
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
