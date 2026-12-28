import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ChevronDown, ChevronUp, Calendar, MapPin, User, Phone, Mail, Check, X } from 'lucide-react';
import { getSupplierOrders, updateOrderStatus } from '../../lib/order-api-service';
import { toast } from 'sonner';
import { serverDate } from '../../lib/dates';

interface Order {
  order_id: number;
  order_number: string;
  order_date: string;
  supplier_total: number;
  status: string;
  shipping_method: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  items: Array<{
    order_item_id: number;
    quantity: number;
    price: string;
    product_id: number;
    product_name: string;
    description: string;
    image_url: string;
  }>;
}

export function SupplierOrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [statusComment, setStatusComment] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const response = await getSupplierOrders();
      if (response.success) {
        setOrders(response.data);
      }
    } catch (error: any) {
      console.error('Failed to load orders:', error);
      toast.error(error.message || 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      setUpdatingOrderId(orderId);
      const comment = statusComment[orderId] || '';
      const response = await updateOrderStatus(orderId, newStatus, comment);
      
      if (response.success) {
        toast.success('Order status updated successfully');
        // Update local state
        setOrders(orders.map(order => 
          order.order_id === orderId 
            ? { ...order, status: newStatus }
            : order
        ));
        // Clear comment
        setStatusComment(prev => ({ ...prev, [orderId]: '' }));
      }
    } catch (error: any) {
      console.error('Failed to update order status:', error);
      toast.error(error.message || 'Failed to update order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      PROCESSING: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      SHIPPED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      DELIVERED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === filterStatus);

  const toggleOrderDetails = (orderId: number) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const formatDate = (dateString: string) => {
    return new Date(serverDate(dateString)).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 
          className="text-3xl font-bold text-foreground mb-2"
          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
        >
          Order Management
        </h2>
        <p 
          className="text-muted-foreground"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          Manage and fulfill customer orders
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['all', 'PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg transition-all ${
              filterStatus === status
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:bg-primary/10'
            }`}
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {status === 'all' ? 'All Orders' : status.charAt(0) + status.slice(1).toLowerCase()}
            {status !== 'all' && (
              <span className="ml-2 px-2 py-0.5 bg-primary/20 rounded-full text-xs">
                {orders.filter(o => o.status === status).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="inline-block w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="mt-4 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Loading orders...
          </p>
        </div>
      )}

      {/* No Orders */}
      {!isLoading && filteredOrders.length === 0 && (
        <div className="text-center py-12 bg-card rounded-2xl">
          <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 
            className="text-2xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            No orders found
          </h3>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {filterStatus === 'all' 
              ? "You don't have any orders yet"
              : `No ${filterStatus.toLowerCase()} orders`}
          </p>
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredOrders.map((order, index) => (
            <motion.div
              key={order.order_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden"
            >
              {/* Order Header */}
              <div
                className="p-6 cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => toggleOrderDetails(order.order_id)}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 
                        className="text-xl font-semibold text-foreground"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Order #{order.order_number}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(order.created_at)}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4" />
                        <span>{order.customer_name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Package className="w-4 h-4" />
                        <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        Your Earnings
                      </p>
                      <p 
                        className="text-2xl font-bold text-primary"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        ${order.supplier_total.toFixed(2)}
                      </p>
                    </div>
                    {expandedOrder === order.order_id ? (
                      <ChevronUp className="w-6 h-6 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </div>

              {/* Order Details (Expanded) */}
              <AnimatePresence>
                {expandedOrder === order.order_id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-border"
                  >
                    <div className="p-6 space-y-6">
                      {/* Customer Information */}
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h4 
                            className="text-lg font-semibold text-foreground mb-3 flex items-center space-x-2"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            <User className="w-5 h-5" />
                            <span>Customer Information</span>
                          </h4>
                          <div 
                            className="space-y-2 text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            <p className="flex items-center space-x-2">
                              <User className="w-4 h-4" />
                              <span>{order.customer_name}</span>
                            </p>
                            <p className="flex items-center space-x-2">
                              <Mail className="w-4 h-4" />
                              <span>{order.customer_email}</span>
                            </p>
                            {order.customer_phone && (
                              <p className="flex items-center space-x-2">
                                <Phone className="w-4 h-4" />
                                <span>{order.customer_phone}</span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 
                            className="text-lg font-semibold text-foreground mb-3 flex items-center space-x-2"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            <MapPin className="w-5 h-5" />
                            <span>Shipping Address</span>
                          </h4>
                          <div 
                            className="text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            <p>{order.address_line}</p>
                            <p>{order.city}, {order.state} {order.postal_code}</p>
                            <p>{order.country}</p>
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div>
                        <h4 
                          className="text-lg font-semibold text-foreground mb-3"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          Your Products in This Order
                        </h4>
                        <div className="space-y-3">
                          {order.items.map((item) => (
                            <div
                              key={item.order_item_id}
                              className="flex items-center space-x-4 p-4 bg-secondary/30 rounded-lg"
                            >
                              <img
                                src={item.image_url || '/placeholder-product.jpg'}
                                alt={item.product_name}
                                className="w-20 h-20 object-cover rounded-lg"
                              />
                              <div className="flex-1">
                                <h5 
                                  className="font-semibold text-foreground"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  {item.product_name}
                                </h5>
                                <p 
                                  className="text-sm text-muted-foreground"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  Quantity: {item.quantity}
                                </p>
                              </div>
                              <div className="text-right">
                                <p 
                                  className="font-semibold text-foreground"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                </p>
                                <p 
                                  className="text-sm text-muted-foreground"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  ${parseFloat(item.price).toFixed(2)} each
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Status Update Actions */}
                      {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && order.status !== 'REFUNDED' && (
                        <div>
                          <h4 
                            className="text-lg font-semibold text-foreground mb-3"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Update Order Status
                          </h4>
                          
                          {/* Comment/Reason Input */}
                          <div className="mb-4">
                            <label 
                              className="block text-sm text-muted-foreground mb-2"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              Add a note or reason (optional)
                            </label>
                            <textarea
                              value={statusComment[order.order_id] || ''}
                              onChange={(e) => setStatusComment(prev => ({ ...prev, [order.order_id]: e.target.value }))}
                              placeholder="e.g., Shipped via FedEx, tracking: 123456789"
                              className="w-full px-4 py-2 rounded-lg bg-secondary/30 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              rows={2}
                            />
                          </div>

                          <div className="flex flex-wrap gap-3">
                            {order.status === 'PENDING' && (
                              <button
                                onClick={() => handleStatusUpdate(order.order_id, 'PROCESSING')}
                                disabled={updatingOrderId === order.order_id}
                                className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                <Check className="w-4 h-4" />
                                <span>Accept & Process</span>
                              </button>
                            )}
                            {order.status === 'PROCESSING' && (
                              <button
                                onClick={() => handleStatusUpdate(order.order_id, 'SHIPPED')}
                                disabled={updatingOrderId === order.order_id}
                                className="flex items-center space-x-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                <Check className="w-4 h-4" />
                                <span>Mark as Shipped</span>
                              </button>
                            )}
                            {order.status === 'SHIPPED' && (
                              <button
                                onClick={() => handleStatusUpdate(order.order_id, 'DELIVERED')}
                                disabled={updatingOrderId === order.order_id}
                                className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                <Check className="w-4 h-4" />
                                <span>Mark as Delivered</span>
                              </button>
                            )}
                            {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
                              <>
                                <button
                                  onClick={() => handleStatusUpdate(order.order_id, 'CANCELLED')}
                                  disabled={updatingOrderId === order.order_id}
                                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  <X className="w-4 h-4" />
                                  <span>Cancel Order</span>
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(order.order_id, 'REFUNDED')}
                                  disabled={updatingOrderId === order.order_id}
                                  className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  <X className="w-4 h-4" />
                                  <span>Refund Order</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
