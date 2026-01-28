import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, Store, Package, DollarSign, Mail, Phone, MapPin, Calendar, Edit, Trash2, User, Star } from 'lucide-react';
import { toast } from 'sonner';
import { getSuppliers, updateSupplier, deleteSupplier, type Supplier } from '../../lib/data-store';

export function SupplierManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Get real suppliers from data-store
  const allSuppliers = getSuppliers();

  const filteredSuppliers = allSuppliers.filter(supplier => {
    const matchesSearch = supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         supplier.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || supplier.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleDeleteSupplier = (supplierId: string) => {
    if (confirm('Are you sure you want to delete this supplier? This will also affect their products.')) {
      deleteSupplier(supplierId);
      setRefreshKey(prev => prev + 1);
      toast.success('Supplier deleted successfully!');
      setViewingSupplier(null);
    }
  };

  const handleEditSupplier = (updatedSupplier: Supplier) => {
    updateSupplier(updatedSupplier.id, updatedSupplier);
    setRefreshKey(prev => prev + 1);
    toast.success('Supplier updated successfully!');
    setEditingSupplier(null);
  };

  const handleToggleStatus = (supplierId: string, currentStatus: 'active' | 'inactive') => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    updateSupplier(supplierId, { status: newStatus });
    setRefreshKey(prev => prev + 1);
    toast.success(`Supplier ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully!`);
    setViewingSupplier(null);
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
          <p className="text-2xl font-semibold text-foreground">{allSuppliers.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Active</p>
          <p className="text-2xl font-semibold text-green-600">{allSuppliers.filter(s => s.status === 'active').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Inactive</p>
          <p className="text-2xl font-semibold text-gray-600">{allSuppliers.filter(s => s.status === 'inactive').length}</p>
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Supplier</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Contact</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Location</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Products</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Revenue</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Rating</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Status</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredSuppliers.map((supplier) => (
                <motion.tr
                  key={supplier.id + refreshKey}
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
                        <p className="text-sm text-muted-foreground">{supplier.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-foreground text-sm">{supplier.email}</p>
                    <p className="text-sm text-muted-foreground">{supplier.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-foreground text-sm">{supplier.city}</p>
                    <p className="text-sm text-muted-foreground">{supplier.country}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted-foreground" />
                      <span className="text-foreground font-medium">{supplier.productsSupplied}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="text-foreground font-medium">${supplier.totalRevenue.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-foreground font-medium">{supplier.rating.toFixed(1)}</span>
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
                    <p className="text-muted-foreground">{viewingSupplier.category}</p>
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
                      <p className="text-foreground">{viewingSupplier.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Address</p>
                      <p className="text-foreground">{viewingSupplier.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Location</p>
                      <p className="text-foreground">{viewingSupplier.city}, {viewingSupplier.country}</p>
                    </div>
                  </div>
                </div>

                {/* Business Stats */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <Package className="w-6 h-6 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-semibold text-foreground">{viewingSupplier.productsSupplied}</p>
                    <p className="text-sm text-muted-foreground">Products</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-semibold text-foreground">${viewingSupplier.totalRevenue.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2 fill-yellow-500" />
                    <p className="text-2xl font-semibold text-foreground">{viewingSupplier.rating.toFixed(1)}</p>
                    <p className="text-sm text-muted-foreground">Rating</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/30 text-center">
                    <Calendar className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-lg font-semibold text-foreground">{viewingSupplier.joinDate}</p>
                    <p className="text-sm text-muted-foreground">Joined</p>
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

                  {/* Category */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Category
                    </label>
                    <input
                      type="text"
                      value={editingSupplier.category}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, category: e.target.value })}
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
                      value={editingSupplier.phone}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, phone: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>

                  {/* City */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={editingSupplier.city}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, city: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Country
                    </label>
                    <input
                      type="text"
                      value={editingSupplier.country}
                      onChange={(e) => setEditingSupplier({ ...editingSupplier, country: e.target.value })}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Address
                  </label>
                  <input
                    type="text"
                    value={editingSupplier.address}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, address: e.target.value })}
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
    </div>
  );
}
