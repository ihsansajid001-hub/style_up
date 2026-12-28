import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, RotateCcw, Trash2, User, Package, Store, Calendar, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getTrashItems, restoreFromTrash, removeFromTrash, bulkRestoreFromTrash, bulkDeleteFromTrash, emptyTrash, TrashItem, TrashItemType } from '../../lib/trash-manager';

export function TrashManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [deletedItems, setDeletedItems] = useState<TrashItem[]>([]);

  // Load trash items on mount
  useEffect(() => {
    loadTrashItems();
  }, []);

  const loadTrashItems = async () => {
    const items = await getTrashItems();
    setDeletedItems(items);
  };

  const filteredItems = deletedItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (item.email && item.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleRestore = async (itemId: number) => {
    const item = deletedItems.find(i => i.id === itemId);
    if (item) {
      const success = await restoreFromTrash(item.id);
      if (success) {
        setDeletedItems(prev => prev.filter(i => i.id !== itemId));
        toast.success(`${item.name} has been restored successfully!`);
      } else {
        toast.error('Failed to restore item');
      }
    }
  };

  const handlePermanentDelete = async (itemId: number) => {
    const item = deletedItems.find(i => i.id === itemId);
    if (!item) return;
    if (confirm(`Are you sure you want to permanently delete "${item.name}"? This action cannot be undone.`)) {
      const success = await removeFromTrash(item.id);
      if (success) {
        setDeletedItems(prev => prev.filter(i => i.id !== itemId));
        toast.success('Item permanently deleted');
      } else {
        toast.error('Failed to delete item');
      }
    }
  };

  const handleBulkRestore = async () => {
    if (selectedItems.length === 0) {
      toast.error('Please select items to restore');
      return;
    }
    const success = await bulkRestoreFromTrash(selectedItems);
    if (success) {
      setDeletedItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
      toast.success(`${selectedItems.length} items restored successfully!`);
      setSelectedItems([]);
    } else {
      toast.error('Failed to restore items');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.length === 0) {
      toast.error('Please select items to delete');
      return;
    }
    if (confirm(`Are you sure you want to permanently delete ${selectedItems.length} items? This action cannot be undone.`)) {
      const success = await bulkDeleteFromTrash(selectedItems);
      if (success) {
        setDeletedItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
        toast.success(`${selectedItems.length} items permanently deleted`);
        setSelectedItems([]);
      } else {
        toast.error('Failed to delete items');
      }
    }
  };

  const handleEmptyTrash = async () => {
    if (deletedItems.length === 0) {
      toast.error('Trash is already empty');
      return;
    }
    if (confirm('Are you sure you want to empty the trash? This will permanently delete all items and cannot be undone.')) {
      const success = await emptyTrash();
      if (success) {
        setDeletedItems([]);
        setSelectedItems([]);
        toast.success('Trash emptied successfully');
      } else {
        toast.error('Failed to empty trash');
      }
    }
  };

  const toggleSelectItem = (itemId: number) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredItems.map(item => item.id));
    }
  };

  const getTypeIcon = (type: TrashItemType) => {
    switch (type) {
      case 'user':
        return <User className="w-5 h-5 text-blue-500" />;
      case 'product':
        return <Package className="w-5 h-5 text-purple-500" />;
      case 'supplier':
        return <Store className="w-5 h-5 text-amber-500" />;
      case 'order':
        return <Package className="w-5 h-5 text-green-500" />;
    }
  };

  const getTypeBadge = (type: TrashItemType) => {
    const badges = {
      user: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      product: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
      supplier: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
      order: 'bg-green-500/10 text-green-600 border-green-500/20',
    };
    return badges[type];
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div>
          <h3 className="text-xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Trash Management
          </h3>
          <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Restore or permanently delete items
          </p>
        </div>
        
        {selectedItems.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={handleBulkRestore}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Selected ({selectedItems.length})</span>
            </button>
            <button
              onClick={handleBulkDelete}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Selected ({selectedItems.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search deleted items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Types</option>
            <option value="user">Users</option>
            <option value="product">Products</option>
            <option value="supplier">Suppliers</option>
            <option value="order">Orders</option>
          </select>
          <button
            onClick={handleEmptyTrash}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 transition-colors border border-red-500/20"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <Trash2 className="w-4 h-4" />
            <span>Empty Trash</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Items</p>
          <p className="text-2xl font-semibold text-foreground">{deletedItems.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Deleted Users</p>
          <p className="text-2xl font-semibold text-blue-600">{deletedItems.filter(i => i.type === 'user').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Deleted Products</p>
          <p className="text-2xl font-semibold text-purple-600">{deletedItems.filter(i => i.type === 'product').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Deleted Suppliers</p>
          <p className="text-2xl font-semibold text-amber-600">{deletedItems.filter(i => i.type === 'supplier').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Deleted Orders</p>
          <p className="text-2xl font-semibold text-green-600">{deletedItems.filter(i => i.type === 'order').length}</p>
        </div>
      </div>

      {/* Deleted Items Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <Trash2 className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl text-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              {searchQuery || filterType !== 'all' ? 'No items found' : 'Trash is empty'}
            </h3>
            <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              {searchQuery || filterType !== 'all' ? 'Try adjusting your filters' : 'Deleted items will appear here'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Type</th>
                  <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Name</th>
                  <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Details</th>
                  <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Deleted</th>
                  <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredItems.map((item) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => toggleSelectItem(item.id)}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(item.type)}
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getTypeBadge(item.type)}`}>
                          {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-foreground font-medium">{item.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      {item.email && (
                        <p className="text-sm text-muted-foreground">{item.email}</p>
                      )}
                      {item.category && (
                        <p className="text-sm text-muted-foreground">{item.category}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <div>
                          <p className="text-sm">{item.deletedAt}</p>
                          <p className="text-xs">by {item.deletedBy}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleRestore(item.id)}
                          className="p-2 hover:bg-green-500/10 rounded-lg transition-colors group"
                          title="Restore"
                        >
                          <RotateCcw className="w-4 h-4 text-muted-foreground group-hover:text-green-600" />
                        </button>
                        <button
                          onClick={() => handlePermanentDelete(item.id)}
                          className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                          title="Delete Permanently"
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground group-hover:text-red-600" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Alert */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex items-start space-x-3">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-amber-600 font-medium mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Important Information
          </p>
          <p className="text-sm text-amber-600/90" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Items in trash can be restored. Once permanently deleted, they cannot be recovered. Consider setting up automatic trash cleanup after 30 days.
          </p>
        </div>
      </div>
    </div>
  );
}