import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, ChevronDown, ChevronUp, Calendar, CreditCard, Truck, MapPin, Phone, ArrowLeft } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getUserOrders, getStatusColor, getPaymentStatusColor, Order } from '../lib/real-orders';

interface OrderHistoryPageProps {
  onNavigate: (page: string) => void;
}

export function OrderHistoryPage({ onNavigate }: OrderHistoryPageProps) {
  const { user } = useAuth();
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  if (!user) {
    onNavigate('login');
    return null;
  }

  // Filter orders by status
  const filteredOrders = filterStatus === 'all' 
    ? getUserOrders(user.id) 
    : getUserOrders(user.id).filter(order => order.status === filterStatus);

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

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
          {/* Back Button */}
          <button
            onClick={() => onNavigate('profile')}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-4 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Back to Profile</span>
          </button>
          
          <h1 
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Order History
          </h1>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Track and manage your orders
          </p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="mb-6 bg-card rounded-xl p-2 border border-border inline-flex flex-wrap gap-2"
        >
          {[
            { label: 'All Orders', value: 'all' },
            { label: 'Pending', value: 'pending' },
            { label: 'Processing', value: 'processing' },
            { label: 'Shipped', value: 'shipped' },
            { label: 'Delivered', value: 'delivered' },
            { label: 'Cancelled', value: 'cancelled' }
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setFilterStatus(filter.value)}
              className={`px-4 py-2 rounded-lg transition-all ${
                filterStatus === filter.value
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              {filter.label}
            </button>
          ))}
        </motion.div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card rounded-xl p-12 text-center border border-border"
            >
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p 
                className="text-xl text-foreground mb-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                No orders found
              </p>
              <p 
                className="text-muted-foreground mb-6"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Start shopping to see your orders here
              </p>
              <button
                onClick={() => onNavigate('shop')}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Start Shopping
              </button>
            </motion.div>
          ) : (
            filteredOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="bg-card rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-colors"
              >
                {/* Order Header */}
                <div
                  onClick={() => toggleOrderDetails(order.id)}
                  className="p-4 md:p-6 cursor-pointer"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center flex-wrap gap-2 mb-2">
                        <h3 
                          className="text-lg text-foreground"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          {order.orderNumber}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs ${getPaymentStatusColor(order.paymentStatus)}`}>
                          {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                        </span>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Package className="w-4 h-4" />
                          <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                          </span>
                        </div>
                        {order.trackingNumber && (
                          <div className="flex items-center space-x-2">
                            <Truck className="w-4 h-4" />
                            <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              {order.trackingNumber}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4">
                      <div className="text-right">
                        <p 
                          className="text-2xl text-foreground"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          ${order.total.toFixed(2)}
                        </p>
                      </div>
                      <button
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                      >
                        {expandedOrder === order.id ? (
                          <ChevronUp className="w-5 h-5 text-foreground" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Order Details (Expandable) */}
                <AnimatePresence>
                  {expandedOrder === order.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-t border-border"
                    >
                      <div className="p-4 md:p-6 space-y-6">
                        {/* Items */}
                        <div>
                          <h4 
                            className="text-lg text-foreground mb-4"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Order Items
                          </h4>
                          <div className="space-y-3">
                            {order.items.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center space-x-4 p-3 bg-secondary/30 rounded-lg"
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-16 h-16 object-cover rounded-lg"
                                />
                                <div className="flex-1">
                                  <p 
                                    className="text-foreground"
                                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                  >
                                    {item.name}
                                  </p>
                                  <p 
                                    className="text-sm text-muted-foreground"
                                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                  >
                                    Qty: {item.quantity} × ${item.price.toFixed(2)}
                                    {item.size && ` • Size: ${item.size}`}
                                    {item.color && ` • Color: ${item.color}`}
                                  </p>
                                </div>
                                <p 
                                  className="text-foreground font-medium"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  ${(item.price * item.quantity).toFixed(2)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Shipping Address */}
                          <div>
                            <h4 
                              className="text-lg text-foreground mb-3 flex items-center space-x-2"
                              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                              <MapPin className="w-5 h-5 text-primary" />
                              <span>Shipping Address</span>
                            </h4>
                            <div 
                              className="text-sm text-muted-foreground space-y-1"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              <p className="text-foreground font-medium">{order.shippingAddress.name}</p>
                              <p>{order.shippingAddress.address}</p>
                              <p>{order.shippingAddress.city} {order.shippingAddress.zipCode}</p>
                              <p className="flex items-center space-x-1 mt-2">
                                <Phone className="w-3 h-3" />
                                <span>{order.shippingAddress.phone}</span>
                              </p>
                            </div>
                          </div>

                          {/* Order Summary */}
                          <div>
                            <h4 
                              className="text-lg text-foreground mb-3 flex items-center space-x-2"
                              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                              <CreditCard className="w-5 h-5 text-primary" />
                              <span>Order Summary</span>
                            </h4>
                            <div 
                              className="space-y-2 text-sm"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              <div className="flex justify-between text-lg text-foreground pt-2">
                                <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Total:</span>
                                <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>${order.total.toFixed(2)}</span>
                              </div>
                              <div className="mt-4 p-3 bg-secondary/50 rounded-lg">
                                <p className="text-xs text-foreground">
                                  Payment Status: {order.paymentStatus}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
                          {order.trackingNumber && order.status === 'shipped' && (
                            <button
                              onClick={() => onNavigate('order-tracking')}
                              className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                              Track Package
                            </button>
                          )}
                          {order.status === 'delivered' && (
                            <button
                              className="flex-1 px-4 py-3 border border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors"
                              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                              Leave Review
                            </button>
                          )}
                          <button
                            className="flex-1 px-4 py-3 border border-border text-foreground rounded-lg hover:bg-secondary transition-colors"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            Download Invoice
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}