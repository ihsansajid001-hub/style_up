import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Edit, Trash2, Eye, Plus, X, Upload, Package, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { AddProductModal } from '../AddProductModal';
import { addToTrash } from '../../lib/trash-manager';
import { getAllProducts, createProduct, updateProduct, deleteProduct } from '../../lib/admin-api-service';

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

export function ProductManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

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

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, []);

  const categories = ['all', 'Paintings', 'Decorations', 'Furniture', 'Fashion', 'Accessories'];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         product.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || product.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleAddProduct = async (product: any) => {
    try {
      const newProduct = await createProduct(product);
      await loadProducts(); // Reload from database
      toast.success('Product added successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add product');
    }
  };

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
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        const productToDelete = products.find(p => p.id === productId);
        if (productToDelete) {
          // Add to trash
          addToTrash({
            id: productToDelete.id,
            type: 'product',
            name: productToDelete.name,
            category: productToDelete.category,
            originalData: productToDelete,
          });
        }
        await deleteProduct(productId);
        await loadProducts(); // Reload from database
        toast.success('Product deleted successfully');
        setViewingProduct(null);
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete product');
      }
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
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <Plus className="w-5 h-5" />
            <span>Add Product</span>
          </button>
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
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-muted-foreground" />
                        </div>
                      )}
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
                        onClick={() => setViewingProduct(product)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="View Details"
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

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddProduct}
      />

      {/* Edit Product Modal */}
      {editingProduct && (
        <AddProductModal
          isOpen={true}
          onClose={() => setEditingProduct(null)}
          onSave={handleEditProduct}
          existingProduct={editingProduct}
        />
      )}

      {/* View Product Modal */}
      <AnimatePresence>
        {viewingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingProduct(null)}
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
                  Product Details
                </h3>
                <button onClick={() => setViewingProduct(null)} className="p-2 hover:bg-secondary rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {viewingProduct.image && (
                  <div className="w-full h-48 rounded-lg overflow-hidden bg-secondary">
                    <img src={viewingProduct.image} alt={viewingProduct.name} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Product Name</p>
                    <p className="text-foreground font-medium">{viewingProduct.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Category</p>
                    <p className="text-foreground font-medium">{viewingProduct.category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Price</p>
                    <p className="text-foreground font-medium">${viewingProduct.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Stock</p>
                    <p className="text-foreground font-medium">{viewingProduct.stock} units</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Status</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(viewingProduct.status)}`}>
                      {viewingProduct.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Sales</p>
                    <p className="text-foreground font-medium">{viewingProduct.sales || 0} sold</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground mb-1">Supplier</p>
                    <p className="text-foreground font-medium">{viewingProduct.supplier || 'N/A'}</p>
                  </div>
                </div>

                {viewingProduct.description && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Description</p>
                    <p className="text-foreground">{viewingProduct.description}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-border">
                <button
                  onClick={() => {
                    setViewingProduct(null);
                    setEditingProduct(viewingProduct);
                  }}
                  className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Edit Product
                </button>
                <button
                  onClick={() => setViewingProduct(null)}
                  className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}