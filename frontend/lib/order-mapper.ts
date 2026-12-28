import type { Order } from './data-store';

// Converts an order from the backend to the format the dashboards use
export function toOrder(o: any): Order {
  const items = o.items.map((item: any) => ({
    productId: String(item.product_id),
    productName: item.product_name || 'Deleted product',
    productImage: item.image_url || '',
    quantity: Number(item.quantity),
    price: Number(item.price),
    total: Number(item.price) * Number(item.quantity),
  }));

  // The database stores the total, the rest is tax (8%) and shipping.
  // Suppliers only see their own part of an order, without tax and shipping.
  const total = Number(o.supplier_total ?? o.total_amount);
  const subtotal = items.reduce((sum: number, item: { total: number }) => sum + item.total, 0);
  const extra = Math.max(0, total - subtotal);
  const tax = Math.min(extra, Math.round(subtotal * 8) / 100);
  const paymentStatuses: Record<string, Order['paymentStatus']> = { COMPLETED: 'paid', FAILED: 'failed' };

  return {
    id: String(o.order_id),
    orderNumber: o.order_number,
    date: o.created_at.replace(' ', 'T'),
    status: o.status.toLowerCase(),
    paymentStatus: paymentStatuses[o.payment_status] || 'pending',
    items,
    subtotal,
    shipping: extra - tax,
    tax,
    total,
    shippingAddress: {
      fullName: o.full_name || o.customer_name || o.email || 'Unknown customer',
      phone: o.phone || o.customer_phone || '',
      addressLine1: o.address_line || '',
      city: o.city || '',
      state: o.state || '',
      zipCode: o.postal_code || '',
      country: o.country || '',
    },
    trackingNumber: o.tracking_number || undefined,
  };
}
