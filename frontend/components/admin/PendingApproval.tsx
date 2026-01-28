import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
  Image as ImageIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { getSuppliers, getProducts, updateSupplier, updateProduct, Supplier, Product } from '../../lib/data-store';
import { createNotification } from '../../lib/notification-service';
import { logActivity } from '../../lib/activity-logger';

export function PendingApproval() {
  const [activeTab, setActiveTab] = useState<'suppliers' | 'products'>('suppliers');
  const [pendingSuppliers, setPendingSuppliers] = useState<Supplier[]>([]);
  const [pendingProducts, setPendingProducts] = useState<Product[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadPendingItems();
  }, []);

  const loadPendingItems = () => {
    const suppliers = getSuppliers().filter(s => !s.verified);
    const products = getProducts().filter(p => !p.approved);
    
    setPendingSuppliers(suppliers);
    setPendingProducts(products);
  };

  const handleApproveSupplier = (supplierId: string) => {
    const supplier = getSuppliers().find(s => s.id === supplierId);
    if (!supplier) return;

    updateSupplier(supplierId, { verified: true });
    
    // Send notification to supplier
    createNotification({
      recipientId: supplierId,
      recipientType: 'supplier',
      type: 'system',
      title: 'Account Approved',
      message: 'Your supplier account has been approved. You can now add products to the platform.'
    });

    // Log activity
    logActivity({
      userId: 'admin',
      userName: 'Admin',
      action: 'approved_supplier',
      target: 'supplier',
      targetId: supplierId,
      details: `Approved supplier: ${supplier.businessName}`
    });

    toast.success(`Supplier "${supplier.businessName}" approved successfully`);
    loadPendingItems();
    setSelectedSupplier(null);

    // Trigger real-time update
    window.dispatchEvent(new Event('dataUpdated'));
  };

  const handleRejectSupplier = (supplierId: string) => {
    const supplier = getSuppliers().find(s => s.id === supplierId);
    if (!supplier) return;

    // Send notification to supplier
    createNotification({
      recipientId: supplierId,
      recipientType: 'supplier',
      type: 'warning',
      title: 'Account Rejected',
      message: 'Your supplier account application has been rejected. Please contact support for more information.'
    });

    // Log activity
    logActivity({
      userId: 'admin',
      userName: 'Admin',
      action: 'rejected_supplier',
      target: 'supplier',
      targetId: supplierId,
      details: `Rejected supplier: ${supplier.businessName}`
    });

    // In a real system, you might want to delete or mark as rejected
    // For now, we'll just keep it unverified
    toast.success(`Supplier "${supplier.businessName}" rejected`);
    loadPendingItems();
    setSelectedSupplier(null);

    // Trigger real-time update
    window.dispatchEvent(new Event('dataUpdated'));
  };

  const handleApproveProduct = (productId: string) => {
    const product = getProducts().find(p => p.id === productId);
    if (!product) return;

    updateProduct(productId, { approved: true });
    
    // Send notification to supplier
    if (product.supplierId) {
      createNotification({
        recipientId: product.supplierId,
        recipientType: 'supplier',
        type: 'product',
        title: 'Product Approved',
        message: `Your product "${product.name}" has been approved and is now live on the platform.`
      });
    }

    // Log activity
    logActivity({
      userId: 'admin',
      userName: 'Admin',
      action: 'approved_product',
      target: 'product',
      targetId: productId,
      details: `Approved product: ${product.name}`
    });

    toast.success(`Product "${product.name}" approved successfully`);
    loadPendingItems();
    setSelectedProduct(null);

    // Trigger real-time update
    window.dispatchEvent(new Event('dataUpdated'));
  };

  const handleRejectProduct = (productId: string) => {
    const product = getProducts().find(p => p.id === productId);
    if (!product) return;

    // Send notification to supplier
    if (product.supplierId) {
      createNotification({
        recipientId: product.supplierId,
        recipientType: 'supplier',
        type: 'warning',
        title: 'Product Rejected',
        message: `Your product "${product.name}" has been rejected. Please review and resubmit.`
      });
    }

    // Log activity
    logActivity({
      userId: 'admin',
      userName: 'Admin',
      action: 'rejected_product',
      target: 'product',
      targetId: productId,
      details: `Rejected product: ${product.name}`
    });

    toast.success(`Product "${product.name}" rejected`);
    loadPendingItems();
    setSelectedProduct(null);

    // Trigger real-time update
    window.dispatchEvent(new Event('dataUpdated'));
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
          {pendingSuppliers.length === 0 ? (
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
                  key={supplier.id}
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
                          {supplier.businessName}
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
                      <span>{supplier.contactPerson}</span>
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
                      <span>Applied: {new Date(supplier.joinDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleApproveSupplier(supplier.id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleRejectSupplier(supplier.id)}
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
          {pendingProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                No pending product approvals
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {pendingProducts.map((product) => {
                const supplier = getSuppliers().find(s => s.id === product.supplierId);
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* Product Image */}
                    <div className="relative h-48 bg-secondary/20">
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={product.images[0]} 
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
                          <span className="text-foreground">{product.category}</span>
                        </div>
                        {supplier && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground flex items-center space-x-1">
                              <Store className="w-4 h-4" />
                              <span>Supplier:</span>
                            </span>
                            <span className="text-foreground truncate ml-2">{supplier.businessName}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>Submitted:</span>
                          </span>
                          <span className="text-foreground">{new Date(product.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex space-x-2">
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
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}