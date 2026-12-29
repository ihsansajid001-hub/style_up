import type { Order } from './data-store';
import { serverDate } from './dates';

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

  // Suppliers only see their own part of an order, without tax and shipping
  const isSupplierPart = o.supplier_total !== undefined;
  const total = Number(isSupplierPart ? o.supplier_total : o.total_amount);
  const paymentStatuses: Record<string, Order['paymentStatus']> = { COMPLETED: 'paid', FAILED: 'failed', REFUNDED: 'refunded' };

  return {
    id: String(o.order_id),
    orderNumber: o.order_number,
    date: serverDate(o.created_at),
    status: o.status.toLowerCase(),
    paymentStatus: paymentStatuses[o.payment_status] || 'pending',
    customerEmail: o.email || o.customer_email || undefined,
    paymentMethod: o.payment_method || undefined,
    items,
    subtotal: isSupplierPart ? total : Number(o.subtotal),
    shipping: isSupplierPart ? 0 : Number(o.shipping_amount),
    tax: isSupplierPart ? 0 : Number(o.tax_amount),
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
