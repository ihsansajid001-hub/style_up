import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Eye, 
  Package,
  Truck,
  CheckCircle,
  Download,
  User,
  MapPin,
  Phone,
  XCircle,
  Edit
} from 'lucide-react';
import { toast } from 'sonner';
import { getOrders, saveOrders, getProducts, type Order } from '../../lib/data-store';

interface SupplierOrderManagementProps {
  supplierName: string;
}

export function SupplierOrderManagement({ supplierName }: SupplierOrderManagementProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, [supplierName]);

  const loadOrders = () => {
    const allOrders = getOrders();
    const allProducts = getProducts();
    
    // Filter orders that contain this supplier's products
    const supplierOrders = allOrders.filter(order => 
      order.items.some(item => {
        const product = allProducts.find(p => p.id === item.productId);
        return product?.supplier === supplierName;
      })
    );
    
    setOrders(supplierOrders);
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shippingAddress.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.items.some(item => item.productName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total, 0)
  };

  // Handle status update
  const handleStatusUpdate = (orderId: string, newStatus: Order['status']) => {
    const allOrders = getOrders();
    const updated = allOrders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    saveOrders(updated);
    loadOrders();
    
    // Update the selected order if it's the one being modified
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
    
    toast.success('Order status updated successfully');
  };

  // Handle tracking number update
  const handleTrackingUpdate = (orderId: string, trackingNumber: string) => {
    const allOrders = getOrders();
    const updated = allOrders.map(order => 
      order.id === orderId ? { ...order, trackingNumber } : order
    );
    saveOrders(updated);
    loadOrders();
    
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, trackingNumber });
    }
    
    toast.success('Tracking number updated successfully');
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'shipped':
        return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'processing':
        return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'pending':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      case 'cancelled':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Total Orders
          </div>
          <div className="text-2xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {stats.total}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Pending
          </div>
          <div className="text-2xl text-orange-600" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {stats.pending}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Processing
          </div>
          <div className="text-2xl text-yellow-600" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {stats.processing}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Shipped
          </div>
          <div className="text-2xl text-blue-600" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {stats.shipped}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Delivered
          </div>
          <div className="text-2xl text-green-600" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {stats.delivered}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Revenue
          </div>
          <div className="text-2xl text-primary" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            ${stats.totalRevenue.toFixed(2)}
          </div>
        </motion.div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by order number, product, customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          />
        </div>
        
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button 
            onClick={() => toast.success('Export feature coming soon!')}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
          >
            <Download className="w-5 h-5" />
            <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Export</span>
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Order Number
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Products
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Customer
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Date
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Total
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Status
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      No orders found
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order, index) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-border hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {order.orderNumber}
                      </p>
                      {order.trackingNumber && (
                        <p className="text-xs text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Tracking: {order.trackingNumber}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                      </div>
                      <p className="text-xs text-muted-foreground truncate max-w-xs">
                        {order.items.map(i => i.productName).join(', ')}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {order.shippingAddress.fullName}
                    </td>
                    <td className="px-6 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {new Date(order.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </td>
                    <td className="px-6 py-4 text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 hover:bg-secondary rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl border border-border max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
                <div>
                  <h3 className="text-2xl text-foreground mb-1" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    Order Details
                  </h3>
                  <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {selectedOrder.orderNumber}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 hover:bg-secondary rounded-lg transition-colors"
                >
                  <XCircle className="w-6 h-6 text-muted-foreground" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Products */}
                <div>
                  <h4 className="text-lg text-foreground mb-3 flex items-center" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    <Package className="w-5 h-5 mr-2" />
                    Products
                  </h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {item.productImage && (
                            <img src={item.productImage} alt={item.productName} className="w-12 h-12 rounded object-cover" />
                          )}
                          <div>
                            <p className="text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              {item.productName}
                            </p>
                            <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              Qty: {item.quantity} × ${item.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <p className="text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          ${item.total.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Info Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        Order Status
                      </h4>
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => handleStatusUpdate(selectedOrder.id, e.target.value as Order['status'])}
                        className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        Tracking Number
                      </h4>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={selectedOrder.trackingNumber || ''}
                          onChange={(e) => {
                            setSelectedOrder({ ...selectedOrder, trackingNumber: e.target.value });
                          }}
                          placeholder="Enter tracking number"
                          className="flex-1 px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                        <button
                          onClick={() => handleTrackingUpdate(selectedOrder.id, selectedOrder.trackingNumber || '')}
                          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        >
                          Save
                        </button>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2 flex items-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <User className="w-4 h-4 mr-2" />
                        Customer Information
                      </h4>
                      <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {selectedOrder.shippingAddress.fullName}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <Phone className="w-3 h-3 mr-2" />
                        {selectedOrder.shippingAddress.phone}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2 flex items-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <MapPin className="w-4 h-4 mr-2" />
                        Shipping Address
                      </h4>
                      <div className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <p>{selectedOrder.shippingAddress.addressLine1}</p>
                        {selectedOrder.shippingAddress.addressLine2 && (
                          <p>{selectedOrder.shippingAddress.addressLine2}</p>
                        )}
                        <p>
                          {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} {selectedOrder.shippingAddress.zipCode}
                        </p>
                        <p>{selectedOrder.shippingAddress.country}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        Order Summary
                      </h4>
                      <div className="space-y-2 bg-secondary/30 rounded-lg p-4">
                        <div className="flex justify-between text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          <span>Subtotal:</span>
                          <span>${selectedOrder.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          <span>Shipping:</span>
                          <span>${selectedOrder.shipping.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          <span>Tax:</span>
                          <span>${selectedOrder.tax.toFixed(2)}</span>
                        </div>
                        <div className="border-t border-border pt-2 flex justify-between text-foreground font-bold" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          <span>Total:</span>
                          <span>${selectedOrder.total.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground text-sm pt-2 border-t border-border" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          <span>Payment Status:</span>
                          <span className={`font-medium ${
                            selectedOrder.paymentStatus === 'paid' ? 'text-green-600' :
                            selectedOrder.paymentStatus === 'pending' ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {selectedOrder.paymentStatus}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground text-sm" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          <span>Order Date:</span>
                          <span>{new Date(selectedOrder.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-border flex justify-end space-x-3 sticky bottom-0 bg-card">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-6 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Close
                </button>
                <button
                  onClick={() => toast.success('Shipping label generated!')}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  <Truck className="w-4 h-4" />
                  <span>Generate Shipping Label</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
