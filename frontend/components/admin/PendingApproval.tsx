import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Store, 
  Package,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Tag,
  DollarSign,
  Image as ImageIcon,
  Eye,
  X
} from 'lucide-react';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';

interface Supplier {
  supplier_id: number;
  business_name: string;
  contact_person: string;
  email: string;
  phone: string;
  address?: string;
  is_verified: boolean;
  created_at: string;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category_name: string;
  supplier_name: string;
  supplier_id: number;
  main_image?: string;
  quantity: number;
  approval_status: string;
  created_at: string;
}

export function PendingApproval() {
  const [activeTab, setActiveTab] = useState<'suppliers' | 'products'>('suppliers');
  const [pendingSuppliers, setPendingSuppliers] = useState<Supplier[]>([]);
  const [pendingProducts, setPendingProducts] = useState<Product[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPendingItems();
  }, [activeTab]);

  const getAdminToken = () => {
    const adminAuth = localStorage.getItem('styleup_admin_auth');
    if (adminAuth) {
      try {
        const parsed = JSON.parse(adminAuth);
        return parsed.token || null;
      } catch {
        return null;
      }
    }
    return null;
  };

  const loadPendingItems = async () => {
    setLoading(true);
    try {
      const token = getAdminToken();
      
      if (!token) {
        toast.error('Admin authentication required. Please log in again.');
        setLoading(false);
        return;
      }
      
      if (activeTab === 'suppliers') {
        const response = await fetch(`${API_BASE_URL}/admin/suppliers/get-all.php`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          // Filter only unverified suppliers
          const unverified = data.data.filter((s: Supplier) => !s.is_verified);
          setPendingSuppliers(unverified);
        } else {
          toast.error(data.message || 'Failed to load pending suppliers');
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/admin/products/get-pending.php`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success) {
          setPendingProducts(data.data);
        } else {
          toast.error(data.message || 'Failed to load pending products');
        }
      }
    } catch (error: any) {
      toast.error('Failed to load pending items: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSupplier = async (supplierId: number) => {
    try {
      const token = getAdminToken();
      const response = await fetch(`${API_BASE_URL}/admin/suppliers/update.php`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: supplierId,
          is_verified: true
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Supplier approved successfully');
        loadPendingItems();
        setSelectedSupplier(null);
      } else {
        toast.error(data.message || 'Failed to approve supplier');
      }
    } catch (error: any) {
      toast.error('Failed to approve supplier: ' + error.message);
    }
  };

  const handleRejectSupplier = async (supplierId: number) => {
    if (!confirm('Are you sure you want to reject this supplier?')) {
      return;
    }

    try {
      const token = getAdminToken();
      const response = await fetch(`${API_BASE_URL}/admin/suppliers/delete.php?id=${supplierId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Supplier rejected and removed');
        loadPendingItems();
        setSelectedSupplier(null);
      } else {
        toast.error(data.message || 'Failed to reject supplier');
      }
    } catch (error: any) {
      toast.error('Failed to reject supplier: ' + error.message);
    }
  };

  const handleApproveProduct = async (productId: number) => {
    try {
      const token = getAdminToken();
      const response = await fetch(`${API_BASE_URL}/admin/products/approve.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ product_id: productId })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Product approved successfully');
        loadPendingItems();
        setSelectedProduct(null);
      } else {
        toast.error(data.message || 'Failed to approve product');
      }
    } catch (error: any) {
      toast.error('Failed to approve product: ' + error.message);
    }
  };

  const handleRejectProduct = async (productId: number) => {
    if (!confirm('Are you sure you want to reject this product?')) {
      return;
    }

    try {
      const token = getAdminToken();
      const response = await fetch(`${API_BASE_URL}/admin/products/reject.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ product_id: productId })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Product rejected');
        loadPendingItems();
        setSelectedProduct(null);
      } else {
        toast.error(data.message || 'Failed to reject product');
      }
    } catch (error: any) {
      toast.error('Failed to reject product: ' + error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex space-x-4 border-b border-border">
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-4 py-3 text-sm font-medium transition-colors relative ${
            activeTab === 'suppliers'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          <div className="flex items-center space-x-2">
            <Store className="w-4 h-4" />
            <span>Pending Suppliers</span>
            {pendingSuppliers.length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {pendingSuppliers.length}
              </span>
            )}
          </div>
          {activeTab === 'suppliers' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-3 text-sm font-medium transition-colors relative ${
            activeTab === 'products'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          <div className="flex items-center space-x-2">
            <Package className="w-4 h-4" />
            <span>Pending Products</span>
            {pendingProducts.length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {pendingProducts.length}
              </span>
            )}
          </div>
          {activeTab === 'products' && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
            />
          )}
        </button>
      </div>

      {/* Content */}
      {activeTab === 'suppliers' && (
        <div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Loading pending suppliers...
              </p>
            </div>
          ) : pendingSuppliers.length === 0 ? (
            <div className="text-center py-12">
              <Store className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                No pending supplier approvals
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {pendingSuppliers.map((supplier) => (
                <motion.div
                  key={`supplier-${supplier.supplier_id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Store className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 
                          className="text-lg text-foreground font-medium"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          {supplier.business_name}
                        </h3>
                        <div className="flex items-center space-x-1 text-xs text-yellow-600 mt-1">
                          <Clock className="w-3 h-3" />
                          <span>Pending Approval</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <User className="w-4 h-4" />
                      <span>{supplier.contact_person}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{supplier.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{supplier.phone}</span>
                    </div>
                    {supplier.address && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate">{supplier.address}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>Applied: {new Date(supplier.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedSupplier(supplier)}
                      className="flex items-center justify-center space-x-1 px-3 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={() => handleApproveSupplier(supplier.supplier_id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleRejectSupplier(supplier.supplier_id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Loading pending products...
              </p>
            </div>
          ) : pendingProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                No pending product approvals
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {pendingProducts.map((product) => (
                <motion.div
                  key={`product-${product.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Product Image */}
                  <div className="relative h-48 bg-secondary/20">
                    {product.main_image ? (
                      <img 
                        src={product.main_image} 
                        alt={product.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-12 h-12 text-muted-foreground opacity-50" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-500 text-white text-xs rounded-full flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>Pending</span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 
                      className="text-lg text-foreground font-medium mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {product.name}
                    </h3>
                    
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {product.description}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center space-x-1">
                          <DollarSign className="w-4 h-4" />
                          <span>Price:</span>
                        </span>
                        <span className="text-foreground font-medium">${product.price}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center space-x-1">
                          <Tag className="w-4 h-4" />
                          <span>Category:</span>
                        </span>
                        <span className="text-foreground">{product.category_name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center space-x-1">
                          <Store className="w-4 h-4" />
                          <span>Supplier:</span>
                        </span>
                        <span className="text-foreground truncate ml-2">{product.supplier_name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>Submitted:</span>
                        </span>
                        <span className="text-foreground">{new Date(product.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedProduct(product)}
                        className="flex items-center justify-center space-x-1 px-3 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </button>
                      <button
                        onClick={() => handleApproveProduct(product.id)}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleRejectProduct(product.id)}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Supplier Detail Modal */}
      <AnimatePresence>
        {selectedSupplier && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    Supplier Details
                  </h3>
                  <p className="text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Review supplier information before approval
                  </p>
                </div>
                <button
                  onClick={() => setSelectedSupplier(null)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Store className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-xl text-foreground font-medium" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      {selectedSupplier.business_name}
                    </h4>
                    <div className="flex items-center space-x-2 text-sm text-yellow-600 mt-1">
                      <Clock className="w-4 h-4" />
                      <span>Pending Approval</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Contact Person</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <User className="w-4 h-4" />
                      <span>{selectedSupplier.contact_person}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Email</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{selectedSupplier.email}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Phone</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{selectedSupplier.phone}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Registration Date</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(selectedSupplier.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {selectedSupplier.address && (
                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Address</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedSupplier.address}</span>
                    </div>
                  </div>
                )}

                <div className="flex space-x-3 pt-4 border-t border-border">
                  <button
                    onClick={() => setSelectedSupplier(null)}
                    className="flex-1 px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      handleRejectSupplier(selectedSupplier.supplier_id);
                    }}
                    className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <XCircle className="w-5 h-5" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => {
                      handleApproveSupplier(selectedSupplier.supplier_id);
                    }}
                    className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Approve</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl border border-border max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    Product Details
                  </h3>
                  <p className="text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Review product information before approval
                  </p>
                </div>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Product Image */}
                <div className="relative h-64 bg-secondary/20 rounded-lg overflow-hidden">
                  {selectedProduct.main_image ? (
                    <img 
                      src={selectedProduct.main_image} 
                      alt={selectedProduct.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-16 h-16 text-muted-foreground opacity-50" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 px-3 py-1 bg-yellow-500 text-white text-sm rounded-full flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>Pending Approval</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-2xl text-foreground font-medium mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    {selectedProduct.name}
                  </h4>
                  <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {selectedProduct.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Price</label>
                    <div className="flex items-center space-x-2 text-foreground text-lg font-medium">
                      <DollarSign className="w-5 h-5" />
                      <span>${selectedProduct.price}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Stock Quantity</label>
                    <div className="flex items-center space-x-2 text-foreground text-lg font-medium">
                      <Package className="w-5 h-5" />
                      <span>{selectedProduct.quantity} units</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Category</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <Tag className="w-4 h-4" />
                      <span>{selectedProduct.category_name}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Supplier</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <Store className="w-4 h-4" />
                      <span>{selectedProduct.supplier_name}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm text-muted-foreground">Submitted Date</label>
                    <div className="flex items-center space-x-2 text-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(selectedProduct.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4 border-t border-border">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="flex-1 px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      handleRejectProduct(selectedProduct.id);
                    }}
                    className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <XCircle className="w-5 h-5" />
                    <span>Reject</span>
                  </button>
                  <button
                    onClick={() => {
                      handleApproveProduct(selectedProduct.id);
                    }}
                    className="flex-1 flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Approve</span>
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