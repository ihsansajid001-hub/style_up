// Mock orders data for Style Up e-commerce

export interface OrderItem {
  productId: number;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: {
    fullName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
  };
  trackingNumber?: string;
  estimatedDelivery?: string;
}

export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    orderNumber: '#SU-2024-001234',
    userId: '1',
    date: '2024-01-10',
    status: 'delivered',
    paymentStatus: 'paid',
    items: [
      {
        productId: 1,
        productName: 'Elegant Silk Dress',
        productImage: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=200',
        quantity: 1,
        price: 189.99,
        total: 189.99
      },
      {
        productId: 4,
        productName: 'Premium Leather Bag',
        productImage: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=200',
        quantity: 1,
        price: 249.99,
        total: 249.99
      }
    ],
    subtotal: 439.98,
    shipping: 0,
    tax: 35.20,
    total: 475.18,
    shippingAddress: {
      fullName: 'John Doe',
      addressLine1: '123 Fashion Street',
      addressLine2: 'Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States',
      phone: '+1 234 567 8900'
    },
    trackingNumber: 'TRK1234567890',
    estimatedDelivery: '2024-01-15'
  },
  {
    id: 'ORD-002',
    orderNumber: '#SU-2024-001567',
    userId: '1',
    date: '2024-01-20',
    status: 'shipped',
    paymentStatus: 'paid',
    items: [
      {
        productId: 2,
        productName: 'Classic Wool Coat',
        productImage: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=200',
        quantity: 1,
        price: 299.99,
        total: 299.99
      }
    ],
    subtotal: 299.99,
    shipping: 15.00,
    tax: 24.00,
    total: 338.99,
    shippingAddress: {
      fullName: 'John Doe',
      addressLine1: '123 Fashion Street',
      addressLine2: 'Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States',
      phone: '+1 234 567 8900'
    },
    trackingNumber: 'TRK9876543210',
    estimatedDelivery: '2024-01-25'
  },
  {
    id: 'ORD-003',
    orderNumber: '#SU-2024-001890',
    userId: '1',
    date: '2024-01-25',
    status: 'processing',
    paymentStatus: 'paid',
    items: [
      {
        productId: 3,
        productName: 'Minimalist White Blouse',
        productImage: 'https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=200',
        quantity: 2,
        price: 79.99,
        total: 159.98
      },
      {
        productId: 5,
        productName: 'Designer Sunglasses',
        productImage: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=200',
        quantity: 1,
        price: 159.99,
        total: 159.99
      }
    ],
    subtotal: 319.97,
    shipping: 10.00,
    tax: 25.60,
    total: 355.57,
    shippingAddress: {
      fullName: 'John Doe',
      addressLine1: '456 Style Avenue',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'United States',
      phone: '+1 234 567 8900'
    },
    estimatedDelivery: '2024-01-30'
  },
  {
    id: 'ORD-004',
    orderNumber: '#SU-2024-002123',
    userId: '1',
    date: '2024-02-01',
    status: 'pending',
    paymentStatus: 'paid',
    items: [
      {
        productId: 13,
        productName: 'Modern Wall Art Canvas',
        productImage: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=200',
        quantity: 1,
        price: 129.99,
        total: 129.99
      }
    ],
    subtotal: 129.99,
    shipping: 12.00,
    tax: 10.40,
    total: 152.39,
    shippingAddress: {
      fullName: 'John Doe',
      addressLine1: '123 Fashion Street',
      addressLine2: 'Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States',
      phone: '+1 234 567 8900'
    },
    estimatedDelivery: '2024-02-08'
  },
  {
    id: 'ORD-005',
    orderNumber: '#SU-2023-009876',
    userId: '1',
    date: '2023-12-15',
    status: 'cancelled',
    paymentStatus: 'refunded',
    items: [
      {
        productId: 6,
        productName: 'Luxury Watch',
        productImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200',
        quantity: 1,
        price: 599.99,
        total: 599.99
      }
    ],
    subtotal: 599.99,
    shipping: 0,
    tax: 48.00,
    total: 647.99,
    shippingAddress: {
      fullName: 'John Doe',
      addressLine1: '123 Fashion Street',
      addressLine2: 'Apt 4B',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States',
      phone: '+1 234 567 8900'
    }
  }
];

// Helper function to get status badge color
export function getStatusColor(status: Order['status']): string {
  switch (status) {
    case 'delivered':
      return 'bg-green-500/10 text-green-600 dark:text-green-400';
    case 'shipped':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
    case 'processing':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
    case 'pending':
      return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
    case 'cancelled':
      return 'bg-red-500/10 text-red-600 dark:text-red-400';
    default:
      return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
  }
}

// Helper function to get payment status badge color
export function getPaymentStatusColor(status: Order['paymentStatus']): string {
  switch (status) {
    case 'paid':
      return 'bg-green-500/10 text-green-600 dark:text-green-400';
    case 'pending':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
    case 'failed':
      return 'bg-red-500/10 text-red-600 dark:text-red-400';
    case 'refunded':
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
    default:
      return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
  }
}
