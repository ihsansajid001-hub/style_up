import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Edit, Trash2, Eye, X, Upload, Package, AlertCircle, Image as ImageIcon, TrendingUp, ShoppingCart, DollarSign, Users } from 'lucide-react';
import { toast } from 'sonner';
import { AddProductModal } from '../AddProductModal'; // Used for editing only
import { addToTrash } from '../../lib/trash-manager';
import { getAllProducts, updateProduct, deleteProduct, getProductAnalytics } from '../../lib/admin-api-service';
import { SafeImage } from '../SafeImage';
import { productSyncService } from '../../lib/product-sync-service';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description?: string;
  status: string;
  approvalStatus?: string;
  sales: number;
  category: string;
  supplier?: string;
  image?: string;
  color?: string;
  size?: string;
}

interface ProductAnalytics {
  product: {
    id: string;
    name: string;
    price: number;
    currentStock: number;
    initialStock: number;
    description: string;
    status: string;
    approvalStatus: string;
    category: string;
    color?: string;
    size?: string;
    image?: string;
    createdAt: string;
  };
  supplier: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  sales: {
    totalOrders: number;
    totalQuantitySold: number;
    totalRevenue: number;
    completedRevenue: number;
    pendingRevenue: number;
    cancelledRevenue: number;
  };
  orders: {
    pending: number;
    processing: number;
    shipped: number;
    delivered: number;
    completed: number;
    cancelled: number;
  };
  recentOrders: Array<{
    orderId: string;
    orderDate: string;
    status: string;
    quantity: number;
    price: number;
    totalAmount: number;
    customer: {
      name: string;
      email: string;
    };
  }>;
}

export function ProductManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [productAnalytics, setProductAnalytics] = useState<ProductAnalytics | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Delete reason modal state
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  // Load products from backend API
  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await getAllProducts();
      setProducts(data);
      console.log('✅ Products loaded from database:', data.length, 'products');
    } catch (error: any) {
      console.error('❌ Error loading products:', error);
      toast.error(error.message || 'Failed to load products from database');
    } finally {
      setLoading(false);
    }
  };

  // Load products on mount and listen for sync events
  useEffect(() => {
    loadProducts();
    
    // Subscribe to product sync events
    const unsubscribeCreated = productSyncService.on('product-created', () => {
      console.log('🔄 Product created - refreshing admin view');
      loadProducts();
    });
    
    const unsubscribeUpdated = productSyncService.on('product-updated', () => {
      console.log('🔄 Product updated - refreshing admin view');
      loadProducts();
    });
    
    const unsubscribeDeleted = productSyncService.on('product-deleted', () => {
      console.log('🔄 Product deleted - refreshing admin view');
      loadProducts();
    });
    
    const unsubscribeApproved = productSyncService.on('product-approved', () => {
      console.log('🔄 Product approved - refreshing admin view');
      loadProducts();
    });
    
    const unsubscribeRejected = productSyncService.on('product-rejected', () => {
      console.log('🔄 Product rejected - refreshing admin view');
      loadProducts();
    });
    
    // Start auto-refresh every 10 seconds
    productSyncService.startAutoRefresh(10000);
    
    // Cleanup
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeApproved();
      unsubscribeRejected();
      productSyncService.stopAutoRefresh();
    };
  }, []);

  const categories = ['all', 'Fashion', 'Paintings', 'Decorations', 'Accessories'];

  // Load product analytics
  const loadProductAnalytics = async (productId: string) => {
    setLoadingAnalytics(true);
    try {
      const data = await getProductAnalytics(productId);
      setProductAnalytics(data);
    } catch (error: any) {
      console.error('❌ Error loading product analytics:', error);
      toast.error(error.message || 'Failed to load product analytics');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  // Handle view product with analytics
  const handleViewProduct = async (product: Product) => {
    setViewingProduct(product);
    await loadProductAnalytics(product.id);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         product.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || product.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleEditProduct = async (product: any) => {
    try {
      await updateProduct(product.id, product);
      await loadProducts(); // Reload from database
      toast.success('Product updated successfully!');
      setEditingProduct(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update product');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setDeletingProduct(product);
      setDeleteReason('');
    }
  };

  const confirmDeleteProduct = async () => {
    if (!deletingProduct || !deleteReason.trim()) {
      toast.error('Please provide a reason for deletion');
      return;
    }

    try {
      const productToDelete = deletingProduct;
      
      // Delete product with reason (backend will move to trash and notify supplier)
      await deleteProduct(productToDelete.id, deleteReason);
      
      // Reload products from database
      await loadProducts();
      
      toast.success('Product deleted and supplier notified');
      setDeletingProduct(null);
      setDeleteReason('');
      setViewingProduct(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete product');
    }
  };

  const handleStatusChange = async (productId: string, newStatus: 'active' | 'inactive' | 'out-of-stock') => {
    try {
      const product = products.find(p => p.id === productId);
      if (product) {
        const updatedProduct = {
          ...product,
          status: newStatus,
          stock: newStatus === 'out-of-stock' ? 0 : product.stock
        };
        await updateProduct(productId, updatedProduct);
        await loadProducts(); // Reload from database
        toast.success(`Product status updated to ${newStatus === 'out-of-stock' ? 'Out of Stock' : newStatus}`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update product status');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: 'bg-green-500/10 text-green-600 border-green-500/20',
      inactive: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
      'out-of-stock': 'bg-red-500/10 text-red-600 border-red-500/20',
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
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
          {/* Admin cannot add products - only suppliers can */}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Products</p>
          <p className="text-2xl font-semibold text-foreground">{products.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Active</p>
          <p className="text-2xl font-semibold text-green-600">{products.filter(p => p.status === 'active').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Out of Stock</p>
          <p className="text-2xl font-semibold text-red-600">{products.filter(p => p.status === 'out-of-stock').length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Sales</p>
          <p className="text-2xl font-semibold text-foreground">{products.reduce((sum, p) => sum + (p.sales || 0), 0)}</p>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Product</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Category</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Price</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Stock</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Status</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Sales</th>
                <th className="px-6 py-4 text-left text-sm text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((product) => (
                <motion.tr
                  key={product.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                        fallback={
                          <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                            <ImageIcon className="w-6 h-6 text-muted-foreground" />
                          </div>
                        }
                      />
                      <div>
                        <p className="text-foreground font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.supplier}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{product.category}</td>
                  <td className="px-6 py-4 text-foreground font-medium">${product.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${
                        product.stock === 0 ? 'text-red-600' : 
                        product.stock <= 5 ? 'text-orange-600' : 
                        'text-muted-foreground'
                      }`}>
                        {product.stock}
                      </span>
                      {product.stock === 0 && (
                        <span className="text-xs px-2 py-0.5 rounded bg-red-500/10 text-red-600 border border-red-500/20 whitespace-nowrap">
                          Out of Stock
                        </span>
                      )}
                      {product.stock > 0 && product.stock <= 5 && (
                        <AlertCircle className="w-4 h-4 text-orange-600" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      product.status === 'active' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                      product.status === 'inactive' ? 'bg-gray-500/10 text-gray-600 border-gray-500/20' :
                      'bg-gray-500/10 text-gray-600 border-gray-500/20'
                    }`}>
                      {product.status === 'active' ? 'Active' : 
                       product.status === 'inactive' ? 'Inactive' : 
                       'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{product.sales || 0}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewProduct(product)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="View Analytics"
                      >
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => setEditingProduct(product)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="Edit Product"
                      >
                        <Edit className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <AddProductModal
          isOpen={true}
          onClose={() => setEditingProduct(null)}
          onSave={handleEditProduct}
          existingProduct={editingProduct}
        />
      )}

      {/* Delete Product Reason Modal */}
      <AnimatePresence>
        {deletingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setDeletingProduct(null);
                setDeleteReason('');
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card rounded-xl border border-border max-w-md w-full p-6 z-10"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl text-foreground font-semibold" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  Delete Product
                </h3>
                <button
                  onClick={() => {
                    setDeletingProduct(null);
                    setDeleteReason('');
                  }}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-red-600 font-medium mb-1">
                        You are about to delete "{deletingProduct.name}"
                      </p>
                      <p className="text-xs text-red-600/80">
                        The supplier will be notified with your reason.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Reason for Deletion *
                  </label>
                  <textarea
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="Please provide a reason for deleting this product..."
                    rows={4}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder:text-muted-foreground resize-none"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This reason will be sent to the supplier as a notification.
                  </p>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => {
                      setDeletingProduct(null);
                      setDeleteReason('');
                    }}
                    className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDeleteProduct}
                    disabled={!deleteReason.trim()}
                    className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Delete Product
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Product Analytics Modal */}
      <AnimatePresence>
        {viewingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setViewingProduct(null);
                setProductAnalytics(null);
              }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-5xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-card border-b border-border p-6 z-10">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    Product Analytics
                  </h3>
                  <button 
                    onClick={() => {
                      setViewingProduct(null);
                      setProductAnalytics(null);
                    }} 
                    className="p-2 hover:bg-secondary rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {loadingAnalytics ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  </div>
                ) : productAnalytics ? (
                  <>
                    {/* Product Info Section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-1">
                        {productAnalytics.product.image ? (
                          <SafeImage 
                            src={productAnalytics.product.image} 
                            alt={productAnalytics.product.name} 
                            className="w-full h-64 rounded-lg object-cover"
                            fallback={
                              <div className="w-full h-64 rounded-lg bg-secondary flex items-center justify-center">
                                <ImageIcon className="w-16 h-16 text-muted-foreground" />
                              </div>
                            }
                          />
                        ) : (
                          <div className="w-full h-64 rounded-lg bg-secondary flex items-center justify-center">
                            <ImageIcon className="w-16 h-16 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      
                      <div className="md:col-span-2 space-y-4">
                        <div>
                          <h4 className="text-2xl font-semibold text-foreground mb-2">{productAnalytics.product.name}</h4>
                          <p className="text-muted-foreground">{productAnalytics.product.description}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Category</p>
                            <p className="text-foreground font-medium">{productAnalytics.product.category}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Price</p>
                            <p className="text-foreground font-medium text-lg">${productAnalytics.product.price.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Status</p>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(productAnalytics.product.status)}`}>
                              {productAnalytics.product.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Approval Status</p>
                            <span className="px-3 py-1 rounded-full text-xs font-medium border bg-green-500/10 text-green-600 border-green-500/20">
                              {productAnalytics.product.approvalStatus.replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Supplier Info */}
                    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <Users className="w-5 h-5 text-primary" />
                        <h5 className="text-lg font-semibold text-foreground">Supplier Information</h5>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Business Name</p>
                          <p className="text-foreground font-medium">{productAnalytics.supplier.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Email</p>
                          <p className="text-foreground">{productAnalytics.supplier.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Phone</p>
                          <p className="text-foreground">{productAnalytics.supplier.phone || 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Stock Analytics */}
                    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <Package className="w-5 h-5 text-primary" />
                        <h5 className="text-lg font-semibold text-foreground">Stock Analytics</h5>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Initial Stock Added</p>
                          <p className="text-2xl font-semibold text-foreground">{productAnalytics.product.initialStock} units</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total Sold</p>
                          <p className="text-2xl font-semibold text-green-600">{productAnalytics.sales.totalQuantitySold} units</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Current Stock</p>
                          <p className={`text-2xl font-semibold ${
                            productAnalytics.product.currentStock === 0 ? 'text-red-600' : 
                            productAnalytics.product.currentStock <= 5 ? 'text-orange-600' : 
                            'text-foreground'
                          }`}>
                            {productAnalytics.product.currentStock} units
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Revenue Analytics */}
                    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <DollarSign className="w-5 h-5 text-primary" />
                        <h5 className="text-lg font-semibold text-foreground">Revenue Analytics</h5>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                          <p className="text-2xl font-semibold text-foreground">${productAnalytics.sales.totalRevenue.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Completed</p>
                          <p className="text-2xl font-semibold text-green-600">${productAnalytics.sales.completedRevenue.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Pending</p>
                          <p className="text-2xl font-semibold text-orange-600">${productAnalytics.sales.pendingRevenue.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Cancelled</p>
                          <p className="text-2xl font-semibold text-red-600">${productAnalytics.sales.cancelledRevenue.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Order Statistics */}
                    <div className="bg-secondary/30 rounded-lg p-4 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <ShoppingCart className="w-5 h-5 text-primary" />
                        <h5 className="text-lg font-semibold text-foreground">Order Statistics</h5>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total Orders</p>
                          <p className="text-xl font-semibold text-foreground">{productAnalytics.sales.totalOrders}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Pending</p>
                          <p className="text-xl font-semibold text-orange-600">{productAnalytics.orders.pending}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Processing</p>
                          <p className="text-xl font-semibold text-blue-600">{productAnalytics.orders.processing}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Shipped</p>
                          <p className="text-xl font-semibold text-purple-600">{productAnalytics.orders.shipped}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Completed</p>
                          <p className="text-xl font-semibold text-green-600">{productAnalytics.orders.completed}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Cancelled</p>
                          <p className="text-xl font-semibold text-red-600">{productAnalytics.orders.cancelled}</p>
                        </div>
                      </div>
                    </div>

                    {/* Recent Orders */}
                    {productAnalytics.recentOrders.length > 0 && (
                      <div>
                        <h5 className="text-lg font-semibold text-foreground mb-3">Recent Orders</h5>
                        <div className="bg-secondary/30 rounded-lg border border-border overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead className="bg-secondary/50">
                                <tr>
                                  <th className="px-4 py-3 text-left text-sm text-foreground">Order ID</th>
                                  <th className="px-4 py-3 text-left text-sm text-foreground">Customer</th>
                                  <th className="px-4 py-3 text-left text-sm text-foreground">Date</th>
                                  <th className="px-4 py-3 text-left text-sm text-foreground">Quantity</th>
                                  <th className="px-4 py-3 text-left text-sm text-foreground">Amount</th>
                                  <th className="px-4 py-3 text-left text-sm text-foreground">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border">
                                {productAnalytics.recentOrders.map((order) => (
                                  <tr key={order.orderId} className="hover:bg-secondary/30">
                                    <td className="px-4 py-3 text-sm text-foreground">#{order.orderId}</td>
                                    <td className="px-4 py-3">
                                      <div>
                                        <p className="text-sm text-foreground font-medium">{order.customer.name}</p>
                                        <p className="text-xs text-muted-foreground">{order.customer.email}</p>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-muted-foreground">
                                      {new Date(order.orderDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-foreground">{order.quantity}</td>
                                    <td className="px-4 py-3 text-sm text-foreground font-medium">
                                      ${(order.quantity * order.price).toFixed(2)}
                                    </td>
                                    <td className="px-4 py-3">
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        order.status === 'completed' ? 'bg-green-500/10 text-green-600' :
                                        order.status === 'pending' ? 'bg-orange-500/10 text-orange-600' :
                                        order.status === 'cancelled' ? 'bg-red-500/10 text-red-600' :
                                        'bg-blue-500/10 text-blue-600'
                                      }`}>
                                        {order.status.replace(/\b\w/g, l => l.toUpperCase())}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    No analytics data available
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 bg-card border-t border-border p-6">
                <div className="flex items-center justify-end space-x-3">
                  <button
                    onClick={() => {
                      setViewingProduct(null);
                      setProductAnalytics(null);
                      if (viewingProduct) {
                        setEditingProduct(viewingProduct);
                      }
                    }}
                    className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    Edit Product
                  </button>
                  <button
                    onClick={() => {
                      setViewingProduct(null);
                      setProductAnalytics(null);
                    }}
                    className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}