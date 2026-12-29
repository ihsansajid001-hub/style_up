import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Eye, 
  Trash2,
  Download,
  Package,
  Truck,
  XCircle,
  Calendar,
  User,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import { toast } from 'sonner';
import type { Order } from '../../lib/data-store';
import { getAllOrders, updateOrderStatus, deleteOrder, refundOrder } from '../../lib/admin-api-service';
import { getStatusColor, getPaymentStatusColor } from '../../lib/orders-data';

const paymentNames = { STRIPE: 'Online (Stripe)', CASH_ON_DELIVERY: 'Cash on delivery', DEMO: 'Demo, nothing was paid' };

// Customers type their own name and address, so it must not become part of the page
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);

// Quotes a value and stops spreadsheet programs from running it as a formula
const csvText = (text: string) => `"${text.replace(/"/g, '""').replace(/^(?=[=+\-@\t\r])/, "'")}"`;

export function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Load orders on mount
  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setOrders(await getAllOrders());
    } catch (error: any) {
      toast.error(error.message || 'Failed to load orders');
    }
  };

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.shippingAddress.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Handle status update
  const handleStatusUpdate = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateOrderStatus(orderId, newStatus);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update order status');
      return;
    }
    // The payment can change along: cash is paid on delivery
    const updated = await getAllOrders().catch(() => orders.map(order => order.id === orderId ? { ...order, status: newStatus } : order));
    setOrders(updated);
    setSelectedOrder(updated.find(order => order.id === orderId) || null);
    toast.success('Order status updated successfully');
  };

  // Pay the customer back through Stripe
  const handleRefund = async (order: Order) => {
    const reason = prompt(`Refund €${order.total.toFixed(2)} to ${order.shippingAddress.fullName}? This cannot be undone.\n\nReason (the customer can read this):`);
    if (reason === null) return;
    try {
      await refundOrder(order.id, reason);
      toast.success('Refunded. The customer gets the money back');
      setSelectedOrder(null);
      await loadOrders();
    } catch (error: any) {
      toast.error(error.message || 'Failed to refund the order');
    }
  };

  // Handle delete order
  const handleDeleteOrder = async (orderId: string) => {
    if (confirm('Are you sure you want to delete this order? It will be cancelled and moved to the trash.')) {
      try {
        await deleteOrder(orderId);
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete order');
        return;
      }
      setOrders(orders.map(order =>
        order.id === orderId ? { ...order, status: 'cancelled' as const } : order
      ));
      setSelectedOrder(null);
      toast.success('Order moved to trash');
    }
  };

  // Download invoice
  const handleDownloadInvoice = (order: Order) => {
    // Create invoice HTML
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${order.orderNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 40px; }
          .header h1 { color: #8B7355; margin: 0; }
          .invoice-details { margin-bottom: 30px; }
          .invoice-details table { width: 100%; }
          .invoice-details td { padding: 8px; }
          .items table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .items th, .items td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          .items th { background-color: #8B7355; color: white; }
          .totals { text-align: right; }
          .totals div { margin: 8px 0; }
          .total { font-size: 18px; font-weight: bold; padding-top: 10px; border-top: 2px solid #333; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Style Up</h1>
          <p>Invoice</p>
        </div>
        <div class="invoice-details">
          <table>
            <tr>
              <td><strong>Invoice Number:</strong> ${order.orderNumber}</td>
              <td><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td><strong>Customer:</strong> ${escapeHtml(order.shippingAddress.fullName)}</td>
              <td><strong>Phone:</strong> ${escapeHtml(order.shippingAddress.phone)}</td>
            </tr>
            <tr>
              <td colspan="2"><strong>Address:</strong> ${escapeHtml(`${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}, ${order.shippingAddress.country}`)}</td>
            </tr>
          </table>
        </div>
        <div class="items">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${escapeHtml(item.productName)}</td>
                  <td>${item.quantity}</td>
                  <td>€${item.price.toFixed(2)}</td>
                  <td>€${item.total.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="totals">
          <div>Subtotal: €${order.subtotal.toFixed(2)}</div>
          <div>Shipping: €${order.shipping.toFixed(2)}</div>
          <div>Tax: €${order.tax.toFixed(2)}</div>
          <div class="total">Total: €${order.total.toFixed(2)}</div>
        </div>
      </body>
      </html>
    `;

    // Create blob and download
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice-${order.orderNumber}.html`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Invoice downloaded successfully');
  };

  // Export orders to CSV
  const handleExport = () => {
    const headers = ['Order ID', 'Order Number', 'Customer', 'Date', 'Items', 'Total', 'Status', 'Payment Status'];
    const rows = filteredOrders.map(order => [
      order.id,
      order.orderNumber,
      csvText(order.shippingAddress.fullName),
      new Date(order.date).toLocaleDateString(),
      order.items.length,
      order.total.toFixed(2),
      order.status,
      order.paymentStatus
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orders-export-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Orders exported successfully');
  };

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
    totalRevenue: orders
      .filter(o => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.total, 0)
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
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
            Cancelled
          </div>
          <div className="text-2xl text-red-600" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            {stats.cancelled}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-lg p-4 border border-border"
        >
          <div className="text-sm text-muted-foreground mb-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Revenue
          </div>
          <div className="text-2xl text-primary" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            €{stats.totalRevenue.toFixed(2)}
          </div>
        </motion.div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by order number, customer name..."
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
            <option value="unpaid">Waiting for payment</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2" onClick={handleExport}>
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
                  Order ID
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Customer
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Date
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Items
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Total
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Status
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Payment
                </th>
                <th className="text-left px-6 py-4 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order, index) => (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-border hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {order.id}
                      </p>
                      <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {order.orderNumber}
                      </p>
                    </div>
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
                  <td className="px-6 py-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                  </td>
                  <td className="px-6 py-4 text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    €{order.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs ${getPaymentStatusColor(order.paymentStatus)}`}>
                      {order.paymentStatus}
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
                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        title="Delete Order"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              No orders found
            </p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-xl border border-border max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex items-center justify-between">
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
              {/* Order Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm text-muted-foreground mb-2 flex items-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      <Calendar className="w-4 h-4 mr-2" />
                      Order Date
                    </h4>
                    <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {new Date(selectedOrder.date).toLocaleDateString('en-US', { 
                        weekday: 'long',
                        month: 'long', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Order Status
                    </h4>
                    <select
                      value={selectedOrder.status}
                      disabled={selectedOrder.status === 'unpaid' || (selectedOrder.paymentMethod === 'STRIPE' && selectedOrder.paymentStatus !== 'paid')}
                      onChange={(e) => handleStatusUpdate(selectedOrder.id, e.target.value as Order['status'])}
                      className="px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      {selectedOrder.status === 'unpaid' && <option value="unpaid">Waiting for payment</option>}
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                      {/* A Stripe payment is refunded with the button below, so the money really goes back */}
                      {(selectedOrder.paymentMethod !== 'STRIPE' || selectedOrder.status === 'refunded') && <option value="refunded">Refunded</option>}
                    </select>
                  </div>

                  <div>
                    <h4 className="text-sm text-muted-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Payment
                    </h4>
                    <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {selectedOrder.paymentMethod ? paymentNames[selectedOrder.paymentMethod] : 'Unknown'} · {selectedOrder.paymentStatus}
                    </p>
                    {selectedOrder.paymentMethod === 'STRIPE' && selectedOrder.paymentStatus === 'paid' && (
                      <button
                        onClick={() => handleRefund(selectedOrder)}
                        className="mt-2 px-4 py-2 border border-red-500/50 text-red-600 rounded-lg hover:bg-red-500/10 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Refund €{selectedOrder.total.toFixed(2)}
                      </button>
                    )}
                  </div>

                  {selectedOrder.trackingNumber && (
                    <div>
                      <h4 className="text-sm text-muted-foreground mb-2 flex items-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <Truck className="w-4 h-4 mr-2" />
                        Tracking Number
                      </h4>
                      <p className="text-foreground font-mono" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        {selectedOrder.trackingNumber}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm text-muted-foreground mb-2 flex items-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      <User className="w-4 h-4 mr-2" />
                      Customer Information
                    </h4>
                    <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {selectedOrder.shippingAddress.fullName}
                    </p>
                    {selectedOrder.customerEmail && (
                      <p className="text-sm text-muted-foreground flex items-center mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <Mail className="w-3 h-3 mr-2" />
                        {selectedOrder.customerEmail}
                      </p>
                    )}
                    {selectedOrder.shippingAddress.phone && (
                      <p className="text-sm text-muted-foreground flex items-center mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        <Phone className="w-3 h-3 mr-2" />
                        {selectedOrder.shippingAddress.phone}
                      </p>
                    )}
                  </div>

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
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="text-lg text-foreground mb-4" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  Order Items
                </h4>
                <div className="space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex items-center space-x-4 p-4 bg-secondary/30 rounded-lg">
                      <img 
                        src={item.productImage} 
                        alt={item.productName}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <p className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          {item.productName}
                        </p>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-foreground font-medium" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          €{item.total.toFixed(2)}
                        </p>
                        <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                          €{item.price.toFixed(2)} each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="border-t border-border pt-4">
                <div className="space-y-2 max-w-sm ml-auto">
                  <div className="flex justify-between text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span>Subtotal</span>
                    <span>€{selectedOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span>Shipping</span>
                    <span>€{selectedOrder.shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    <span>Tax</span>
                    <span>€{selectedOrder.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg text-foreground pt-2 border-t border-border" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                    <span>Total</span>
                    <span>€{selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border flex justify-end space-x-3">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-6 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Close
              </button>
              <button
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                onClick={() => handleDownloadInvoice(selectedOrder)}
              >
                <Download className="w-4 h-4" />
                <span>Download Invoice</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}