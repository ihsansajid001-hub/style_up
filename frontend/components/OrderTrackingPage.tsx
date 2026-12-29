import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  Mail,
  Calendar} from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { getCustomerOrders, lookupOrder } from '../lib/order-api-service';
import { serverDate } from '../lib/dates';

interface OrderTrackingPageProps {
  onNavigate: (page: string) => void;
  orderId?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  trackingNumber?: string;
  date: string;
  status: string;
  total: number;
  address: string;
  city: string;
  state: string;
  items: { id: string; name: string; image: string; quantity: number; price: number }[];
}

interface TrackingEvent {
  id: string;
  status: string;
  description: string;
  location: string;
  timestamp: string;
  completed: boolean;
}

const toTracked = (o: any): Order => ({
  id: String(o.order_id ?? o.order_number),
  orderNumber: o.order_number,
  trackingNumber: o.tracking_number || [...new Set(o.items.map((item: any) => item.tracking_number).filter(Boolean))].join(', ') || undefined,
  date: serverDate(o.created_at),
  status: o.status.toLowerCase(),
  total: Number(o.total_amount),
  address: o.address_line || '',
  city: o.city || '',
  state: o.state || '',
  items: o.items.map((item: any, index: number) => ({
    id: String(item.order_item_id ?? index),
    name: item.product_name || 'Deleted product',
    image: item.image_url || '',
    quantity: Number(item.quantity),
    price: Number(item.price),
  })),
});

const findOrder = (orders: Order[], text: string) => {
  const search = text.trim().toUpperCase();
  return orders.find(order =>
    [order.id, order.orderNumber, order.trackingNumber].some(value => value?.toUpperCase() === search)
  ) || null;
};

export function OrderTrackingPage({ onNavigate, orderId }: OrderTrackingPageProps) {
  const { user } = useAuth();
  const [trackingNumber, setTrackingNumber] = useState(orderId || '');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [email, setEmail] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!user) return;
    getCustomerOrders()
      .then(response => {
        const loaded: Order[] = response.data.map(toTracked);
        setOrders(loaded);
        if (orderId) {
          const order = findOrder(loaded, orderId);
          setTrackedOrder(order);
          setNotFound(!order);
        }
      })
      .catch(error => toast.error(error.message || 'Failed to load orders'));
  }, [user?.id, orderId]);

  // Find order by tracking number or order ID
  const handleTrackOrder = async () => {
    let order = findOrder(orders, trackingNumber);
    // Without an account the email address shows that the order is yours
    if (!user) {
      if (!trackingNumber.trim() || !email.trim()) {
        toast.error('Please enter your order number and email address');
        return;
      }
      try {
        order = toTracked(await lookupOrder(trackingNumber, email));
      } catch (error: any) {
        setTrackedOrder(null);
        toast.error(error.message || 'Failed to look up the order');
        return;
      }
    }
    setTrackedOrder(order);
    setNotFound(!order);
    if (!order) toast.error('No order found with this number');
  };

  // Generate tracking timeline based on order status
  const getTrackingTimeline = (order: Order): TrackingEvent[] => {
    const baseTimeline: TrackingEvent[] = [
      {
        id: '1',
        status: 'Order Placed',
        description: 'Your order has been confirmed',
        location: 'Online',
        timestamp: order.date,
        completed: true,
      },
      {
        id: '2',
        status: 'Processing',
        description: 'We are preparing your items',
        location: 'Warehouse',
        timestamp: '',
        completed: ['processing', 'shipped', 'delivered'].includes(order.status),
      },
      {
        id: '3',
        status: 'Shipped',
        description: 'Package is on the way',
        location: 'In Transit',
        timestamp: '',
        completed: ['shipped', 'delivered'].includes(order.status),
      },
      {
        id: '4',
        status: 'Out for Delivery',
        description: 'Package is out for delivery',
        location: [order.city, order.state].filter(Boolean).join(', '),
        timestamp: '',
        completed: order.status === 'delivered',
      },
      {
        id: '5',
        status: 'Delivered',
        description: 'Package has been delivered',
        location: order.address,
        timestamp: '',
        completed: order.status === 'delivered',
      },
    ];

    return baseTimeline;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Pending';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (completed: boolean, index: number, totalLength: number) => {
    if (completed) {
      return <CheckCircle2 className="w-6 h-6 text-primary" />;
    } else if (index === 0) {
      return <Package className="w-6 h-6 text-muted-foreground" />;
    } else if (index === totalLength - 1) {
      return <MapPin className="w-6 h-6 text-muted-foreground" />;
    } else {
      return <Truck className="w-6 h-6 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-secondary/20 py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <button
            onClick={() => onNavigate(user ? 'order-history' : 'home')}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-4 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>{user ? 'Back to Order History' : 'Back to Home'}</span>
          </button>

          <h1
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Track Your Order
          </h1>
          <p
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {user ? 'Enter your tracking number or order number' : 'Enter your order number and the email address you ordered with'}
          </p>
        </motion.div>

        {/* Tracking Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="bg-card rounded-xl border border-border p-6 mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder={user ? 'Enter tracking number or order number' : 'Order number, for example ORD-2026-1A2B3C4D'}
              aria-label="Order number"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTrackOrder()}
              className="flex-1 px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            />
            {!user && (
              <input
                type="email"
                placeholder="Email address"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleTrackOrder()}
                className="flex-1 px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              />
            )}
            <button
              onClick={handleTrackOrder}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Track Order
            </button>
          </div>

          {/* Quick Access to Recent Orders */}
          {orders.length > 0 && <div className="mt-4 pt-4 border-t border-border">
            <p
              className="text-sm text-muted-foreground mb-2"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Recent Orders:
            </p>
            <div className="flex flex-wrap gap-2">
              {orders.slice(0, 3).map((order) => (
                <button
                  key={order.id}
                  onClick={() => {
                    setTrackingNumber(order.trackingNumber || order.orderNumber);
                    setTrackedOrder(order);
                  }}
                  className="px-3 py-1.5 text-xs bg-secondary hover:bg-secondary/80 text-foreground rounded-lg transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {order.orderNumber}
                </button>
              ))}
            </div>
          </div>}
        </motion.div>

        {/* Tracking Results */}
        {trackedOrder && (
          <div className="space-y-6">
            {/* Order Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="bg-card rounded-xl border border-border p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h2
                    className="text-2xl text-foreground mb-1"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {trackedOrder.orderNumber}
                  </h2>
                  <p
                    className="text-muted-foreground text-sm"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Tracking: {trackedOrder.trackingNumber || 'N/A'}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className="text-3xl text-foreground mb-1"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    €{trackedOrder.total.toFixed(2)}
                  </p>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm ${
                      trackedOrder.status === 'delivered'
                        ? 'bg-green-100 text-green-700'
                        : trackedOrder.status === 'shipped'
                        ? 'bg-blue-100 text-blue-700'
                        : trackedOrder.status === 'processing'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {trackedOrder.status === 'unpaid' ? 'Waiting for payment' : trackedOrder.status.charAt(0).toUpperCase() + trackedOrder.status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
                <div className="flex items-start space-x-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p
                      className="text-xs text-muted-foreground mb-1"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Order Date
                    </p>
                    <p
                      className="text-sm text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      {formatDate(trackedOrder.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p
                      className="text-xs text-muted-foreground mb-1"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Delivery Address
                    </p>
                    <p
                      className="text-sm text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      {[trackedOrder.city, trackedOrder.state].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Tracking Timeline: an unpaid, cancelled or refunded order is not on its way */}
            {!['unpaid', 'cancelled', 'refunded'].includes(trackedOrder.status) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="bg-card rounded-xl border border-border p-6"
            >
              <h3
                className="text-xl text-foreground mb-6"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Tracking Timeline
              </h3>

              <div className="space-y-6">
                {getTrackingTimeline(trackedOrder).map((event, index, array) => (
                  <div key={event.id} className="relative">
                    <div className="flex items-start space-x-4">
                      {/* Icon */}
                      <div className="relative flex-shrink-0">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            event.completed ? 'bg-primary/10' : 'bg-secondary'
                          }`}
                        >
                          {getStatusIcon(event.completed, index, array.length)}
                        </div>

                        {/* Vertical line */}
                        {index < array.length - 1 && (
                          <div
                            className={`absolute left-6 top-12 w-0.5 h-16 ${
                              event.completed ? 'bg-primary' : 'bg-border'
                            }`}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-8">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4
                              className={`text-lg mb-1 ${
                                event.completed ? 'text-foreground' : 'text-muted-foreground'
                              }`}
                              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                              {event.status}
                            </h4>
                            <p
                              className="text-sm text-muted-foreground mb-2"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {event.description}
                            </p>
                            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                {event.location}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p
                              className="text-xs text-muted-foreground whitespace-nowrap"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {!event.completed ? 'Pending' : event.timestamp ? formatDate(event.timestamp) : 'Done'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            )}

            {/* Order Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="bg-card rounded-xl border border-border p-6"
            >
              <h3
                className="text-xl text-foreground mb-4"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Items in this Order
              </h3>
              <div className="space-y-3">
                {trackedOrder.items.map((item) => (
                  <div
                    key={item.id}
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
                        Qty: {item.quantity} × €{item.price.toFixed(2)}
                      </p>
                    </div>
                    <p
                      className="text-foreground font-medium"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      €{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Contact Support */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="bg-primary/5 rounded-xl border border-primary/20 p-6"
            >
              <h3
                className="text-lg text-foreground mb-4"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Need Help with Your Order?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Write to us
                    </p>
                    <button
                      onClick={() => onNavigate('contact')}
                      className="text-foreground hover:text-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      Contact form
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* No Results */}
        {user && notFound && !trackedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-card rounded-xl border border-border p-12 text-center"
          >
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3
              className="text-xl text-foreground mb-2"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Order Not Found
            </h3>
            <p
              className="text-muted-foreground mb-6"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              We couldn't find an order with that tracking number. Please check and try again.
            </p>
            <button
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 border border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Contact Support
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}