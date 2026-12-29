import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ChevronDown, ChevronUp, Calendar, Truck, MapPin, ArrowLeft, Clock } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getCustomerOrders } from '../lib/order-api-service';
import { toast } from 'sonner';
import { serverDate } from '../lib/dates';

interface OrderHistoryPageProps {
  onNavigate: (page: string) => void;
}

interface Order {
  order_id: number;
  order_number: string;
  order_date: string;
  subtotal: string;
  discount_amount: string;
  shipping_amount: string;
  tax_amount: string;
  total_amount: string;
  status: string;
  shipping_method: string;
  created_at: string;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  cancellation_reason?: string;
  refund_reason?: string;
  supplier_notes?: string;
  items: Array<{
    order_item_id: number;
    quantity: number;
    price: string;
    product_id: number;
    product_name: string;
    description: string;
    image_url: string;
    supplier_id: number;
    supplier_name: string;
    status: string;
    tracking_number?: string;
    carrier?: string;
  }>;
}

export function OrderHistoryPage({ onNavigate }: OrderHistoryPageProps) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      onNavigate('login');
      return;
    }
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    try {
      setIsLoading(true);
      const response = await getCustomerOrders();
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

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      UNPAID: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      PROCESSING: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      SHIPPED: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      DELIVERED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      REFUNDED: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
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

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary/20 py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <button
            onClick={() => onNavigate('profile')}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Profile</span>
          </button>

          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Package className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 
                className="text-4xl md:text-5xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Order History
              </h1>
              <p 
                className="text-muted-foreground text-lg"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Track and manage your orders
              </p>
            </div>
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
              </button>
            ))}
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="mt-4 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Loading your orders...
            </p>
          </div>
        )}

        {/* Orders List */}
        {!isLoading && filteredOrders.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-card rounded-2xl"
          >
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 
              className="text-2xl text-foreground mb-2"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              No orders found
            </h3>
            <p 
              className="text-muted-foreground mb-6"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {filterStatus === 'all' 
                ? "You haven't placed any orders yet"
                : `No ${filterStatus.toLowerCase()} orders`}
            </p>
            <button
              onClick={() => onNavigate('shop')}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Start Shopping
            </button>
          </motion.div>
        )}

        {/* Orders */}
        <div className="space-y-4">
          <AnimatePresence>
            {filteredOrders.map((order, index) => (
              <motion.div
                key={order.order_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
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
                          <Package className="w-4 h-4" />
                          <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Truck className="w-4 h-4" />
                          <span>{order.shipping_method}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between md:justify-end gap-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Total Amount
                        </p>
                        <p 
                          className="text-2xl font-bold text-primary"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          €{parseFloat(order.total_amount).toFixed(2)}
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
                        {/* Shipping Address */}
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

                        {/* Order Items */}
                        <div>
                          <h4 
                            className="text-lg font-semibold text-foreground mb-3"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Order Items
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
                                    Supplier: {item.supplier_name}
                                  </p>
                                  <p 
                                    className="text-sm text-muted-foreground"
                                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                  >
                                    Quantity: {item.quantity}
                                  </p>
                                  <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                    {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
                                    {item.tracking_number && ` · Tracking: ${[item.carrier, item.tracking_number].filter(Boolean).join(' ')}`}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p 
                                    className="font-semibold text-foreground"
                                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                  >
                                    €{(parseFloat(item.price) * item.quantity).toFixed(2)}
                                  </p>
                                  <p 
                                    className="text-sm text-muted-foreground"
                                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                  >
                                    €{parseFloat(item.price).toFixed(2)} each
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Amounts as stored with the order */}
                        <div className="space-y-1 text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {[
                            ['Subtotal', order.subtotal],
                            ['Discount', order.discount_amount],
                            ['Shipping', order.shipping_amount],
                            ['Tax', order.tax_amount],
                            ['Total', order.total_amount],
                          ].filter(([label, amount]) => label !== 'Discount' || Number(amount) > 0).map(([label, amount]) => (
                            <div key={label} className={`flex justify-between ${label === 'Total' ? 'text-foreground font-semibold' : ''}`}>
                              <span>{label}</span>
                              <span>{label === 'Discount' && '-'}€{Number(amount).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        {/* Order Status Timeline */}
                        <div>
                          <h4 
                            className="text-lg font-semibold text-foreground mb-3 flex items-center space-x-2"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            <Clock className="w-5 h-5" />
                            <span>Order Status</span>
                          </h4>
                          <div className="space-y-3">
                            <div className="flex items-center space-x-2">
                              <div className={`px-4 py-2 rounded-lg ${getStatusColor(order.status)}`}>
                                {order.status}
                              </div>
                              <p 
                                className="text-sm text-muted-foreground"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                {order.status === 'UNPAID' && 'We are waiting for your payment. Without payment the order is cancelled'}
                                {order.status === 'PENDING' && 'Your order is being prepared'}
                                {order.status === 'PROCESSING' && 'Your order is being processed by the supplier'}
                                {order.status === 'SHIPPED' && 'Your order is on its way'}
                                {order.status === 'DELIVERED' && 'Your order has been delivered'}
                                {order.status === 'CANCELLED' && 'This order was cancelled'}
                                {order.status === 'REFUNDED' && 'This order was refunded'}
                              </p>
                            </div>

                            {/* Display cancellation reason */}
                            {order.status === 'CANCELLED' && order.cancellation_reason && (
                              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                <p 
                                  className="text-sm font-semibold text-red-800 dark:text-red-400 mb-1"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  Cancellation Reason:
                                </p>
                                <p 
                                  className="text-sm text-red-700 dark:text-red-300"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  {order.cancellation_reason}
                                </p>
                              </div>
                            )}

                            {/* Display refund reason */}
                            {order.status === 'REFUNDED' && order.refund_reason && (
                              <div className="p-4 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg">
                                <p 
                                  className="text-sm font-semibold text-gray-800 dark:text-gray-400 mb-1"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  Refund Reason:
                                </p>
                                <p 
                                  className="text-sm text-gray-700 dark:text-gray-300"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  {order.refund_reason}
                                </p>
                              </div>
                            )}

                            {/* Display supplier notes */}
                            {order.supplier_notes && (
                              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <p 
                                  className="text-sm font-semibold text-blue-800 dark:text-blue-400 mb-1"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  Supplier Note:
                                </p>
                                <p 
                                  className="text-sm text-blue-700 dark:text-blue-300"
                                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                >
                                  {order.supplier_notes}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
