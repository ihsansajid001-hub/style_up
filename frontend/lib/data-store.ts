// Centralized Data Store for Admin Dashboard

// Storage keys
const USERS_KEY = 'styleup_users';
const PRODUCTS_KEY = 'styleup_products';
const SUPPLIERS_KEY = 'styleup_suppliers';
const ORDERS_KEY = 'styleup_orders';
const REVIEWS_KEY = 'styleup_reviews';

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'supplier';
  status: 'active' | 'inactive';
  phone?: string;
  address?: string;
  joinDate: string;
  totalOrders?: number;
  totalSpent?: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive' | 'out-of-stock';
  image: string;
  images?: string[]; // Multiple images
  description?: string;
  sales: number;
  rating?: number;
  supplier?: string;
  supplierId?: string;
  approval_status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  approved?: boolean; // Admin approval status - defaults to false
  createdAt: string;
}

export interface Supplier {
  id: string;
  name?: string;
  businessName: string; // Business/Company name
  email: string;
  phone: string;
  address: string;
  city?: string;
  country?: string;
  contactPerson: string; // Contact person name
  category?: string;
  status: 'active' | 'inactive';
  productsSupplied: number;
  totalRevenue: number;
  rating: number;
  joinDate: string;
  verified?: boolean; // Admin verification status - defaults to false
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean; // true if user purchased the product
}

export interface ProductRating {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  date: string;
  verified: boolean;
}

export interface ProductComment {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  comment: string;
  date: string;
  verified: boolean;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'unpaid' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded';
  customerEmail?: string;
  paymentMethod?: 'STRIPE' | 'CASH_ON_DELIVERY' | 'DEMO';
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  trackingNumber?: string;
  userId?: string;
}

// Initialize with minimal realistic data
function initializeData() {
  // Only initialize if data doesn't exist - preserves real user data
  
  // Products - Start with empty or minimal demo data from Demo Supplier
  if (!localStorage.getItem(PRODUCTS_KEY)) {
    const initialProducts: Product[] = [
      {
        id: 'prod_1',
        name: 'Classic Leather Jacket',
        category: 'Fashion',
        price: 299.99,
        stock: 15,
        status: 'active',
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400',
        description: 'Premium leather jacket with vintage finish',
        sales: 5,
        rating: 4.5,
        supplier: 'Demo Supplier',
        supplierId: 'sup_1',
        approved: true,
        createdAt: new Date().toISOString().split('T')[0]
      },
      {
        id: 'prod_2',
        name: 'Modern Table Lamp',
        category: 'Decorations',
        price: 129.99,
        stock: 8,
        status: 'active',
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
        description: 'Contemporary table lamp with adjustable brightness',
        sales: 3,
        rating: 4.7,
        supplier: 'Demo Supplier',
        supplierId: 'sup_1',
        approved: true,
        createdAt: new Date().toISOString().split('T')[0]
      },
      {
        id: 'prod_3',
        name: 'Designer Handbag',
        category: 'Fashion',
        price: 199.99,
        stock: 12,
        status: 'active',
        image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400',
        description: 'Elegant designer handbag with premium materials',
        sales: 7,
        rating: 4.8,
        supplier: 'Demo Supplier',
        supplierId: 'sup_1',
        approved: true,
        createdAt: new Date().toISOString().split('T')[0]
      }
    ];
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initialProducts));
  }

  // Suppliers - Match real supplier accounts
  if (!localStorage.getItem(SUPPLIERS_KEY)) {
    const initialSuppliers: Supplier[] = [
      {
        id: 'sup_1',
        name: 'Demo Supplier',
        businessName: 'Demo Supplier Co.',
        email: 'supplier@styleup.com',
        phone: '+1 555 0100',
        address: '100 Style Avenue',
        city: 'New York',
        country: 'USA',
        contactPerson: 'John Doe',
        category: 'Fashion & Decor',
        status: 'active',
        productsSupplied: 3,
        totalRevenue: 0,
        rating: 5.0,
        joinDate: new Date().toISOString().split('T')[0],
        verified: true
      }
    ];
    localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(initialSuppliers));
  }

  // Orders - Start empty or with minimal demo orders
  if (!localStorage.getItem(ORDERS_KEY)) {
    const initialOrders: Order[] = [
      {
        id: 'ord_1',
        orderNumber: 'ORD-2025-0001',
        date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        status: 'delivered',
        paymentStatus: 'paid',
        items: [
          {
            productId: 'prod_1',
            productName: 'Classic Leather Jacket',
            productImage: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400',
            quantity: 1,
            price: 299.99,
            total: 299.99
          }
        ],
        subtotal: 299.99,
        shipping: 15.00,
        tax: 26.25,
        total: 341.24,
        shippingAddress: {
          fullName: 'Demo User',
          phone: '+1 234 567 8900',
          addressLine1: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        trackingNumber: 'TRK' + Date.now(),
        userId: '1'
      },
      {
        id: 'ord_2',
        orderNumber: 'ORD-2025-0002',
        date: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        status: 'processing',
        paymentStatus: 'paid',
        items: [
          {
            productId: 'prod_2',
            productName: 'Modern Table Lamp',
            productImage: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400',
            quantity: 2,
            price: 129.99,
            total: 259.98
          }
        ],
        subtotal: 259.98,
        shipping: 12.00,
        tax: 22.68,
        total: 294.66,
        shippingAddress: {
          fullName: 'Demo User',
          phone: '+1 234 567 8900',
          addressLine1: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        userId: '1'
      }
    ];
    localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
  }

  // Reviews - Start empty or with minimal demo reviews
  if (!localStorage.getItem(REVIEWS_KEY)) {
    const initialReviews: Review[] = [
      {
        id: 'rev_1',
        productId: 'prod_1',
        userId: '1',
        userName: 'Demo User',
        rating: 5,
        comment: 'Great product, very satisfied!',
        date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        verified: true
      },
      {
        id: 'rev_2',
        productId: 'prod_2',
        userId: '1',
        userName: 'Demo User',
        rating: 4,
        comment: 'Good quality, but a bit expensive.',
        date: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        verified: true
      }
    ];
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(initialReviews));
  }
}

// Call initialization
initializeData();

// CRUD Operations for Users
export function getUsers(): User[] {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
}

export function addUser(user: User): void {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function updateUser(userId: string, updates: Partial<User>): void {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
}

export function deleteUser(userId: string): void {
  const users = getUsers().filter(u => u.id !== userId);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function restoreUser(user: User): void {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// CRUD Operations for Products
export function getProducts(): Product[] {
  const products = localStorage.getItem(PRODUCTS_KEY);
  return products ? JSON.parse(products) : [];
}

export function addProduct(product: Product): void {
  const products = getProducts();
  products.push(product);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function updateProduct(productId: string, updates: Partial<Product>): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === productId);
  if (index !== -1) {
    products[index] = { ...products[index], ...updates };
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }
}

export function deleteProduct(productId: string): void {
  const products = getProducts().filter(p => p.id !== productId);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function restoreProduct(product: Product): void {
  const products = getProducts();
  products.push(product);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

// Helper function to save all products at once
export function saveProducts(products: Product[]): void {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

// CRUD Operations for Suppliers
export function getSuppliers(): Supplier[] {
  const suppliers = localStorage.getItem(SUPPLIERS_KEY);
  return suppliers ? JSON.parse(suppliers) : [];
}

export function addSupplier(supplier: Supplier): void {
  const suppliers = getSuppliers();
  suppliers.push(supplier);
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
}

export function updateSupplier(supplierId: string, updates: Partial<Supplier>): void {
  const suppliers = getSuppliers();
  const index = suppliers.findIndex(s => s.id === supplierId);
  if (index !== -1) {
    suppliers[index] = { ...suppliers[index], ...updates };
    localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
  }
}

export function deleteSupplier(supplierId: string): void {
  const suppliers = getSuppliers().filter(s => s.id !== supplierId);
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
}

export function restoreSupplier(supplier: Supplier): void {
  const suppliers = getSuppliers();
  suppliers.push(supplier);
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
}

// CRUD Operations for Orders
export function getOrders(): Order[] {
  const orders = localStorage.getItem(ORDERS_KEY);
  return orders ? JSON.parse(orders) : [];
}

export function addOrder(order: Order): void {
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  
  // Update product sales count
  order.items.forEach(item => {
    const products = getProducts();
    const productIndex = products.findIndex(p => p.id === item.productId);
    if (productIndex !== -1) {
      products[productIndex].sales = (products[productIndex].sales || 0) + item.quantity;
      // Reduce stock
      products[productIndex].stock = Math.max(0, products[productIndex].stock - item.quantity);
      if (products[productIndex].stock === 0) {
        products[productIndex].status = 'out-of-stock';
      }
      saveProducts(products);
    }
  });
}

export function updateOrder(orderId: string, updates: Partial<Order>): void {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === orderId);
  if (index !== -1) {
    orders[index] = { ...orders[index], ...updates };
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }
}

export function deleteOrder(orderId: string): void {
  const orders = getOrders().filter(o => o.id !== orderId);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function restoreOrder(order: Order): void {
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// Helper function to save all orders at once
export function saveOrders(orders: Order[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// Helper function to sync supplier data with products
export function syncSupplierStats(): void {
  const suppliers = getSuppliers();
  const products = getProducts();
  const orders = getOrders();
  
  suppliers.forEach(supplier => {
    // Count products
    const supplierProducts = products.filter(p => p.supplier === supplier.name);
    supplier.productsSupplied = supplierProducts.length;
    
    // Calculate revenue from orders
    let totalRevenue = 0;
    orders.forEach(order => {
      order.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product && product.supplier === supplier.name) {
          totalRevenue += item.total;
        }
      });
    });
    supplier.totalRevenue = totalRevenue;
  });
  
  localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(suppliers));
}

// Auto-sync supplier stats periodically
if (typeof window !== 'undefined') {
  // Sync on load
  syncSupplierStats();
}

// CRUD Operations for Reviews
export function getReviews(): Review[] {
  const reviews = localStorage.getItem(REVIEWS_KEY);
  return reviews ? JSON.parse(reviews) : [];
}

export function addReview(review: Review): void {
  const reviews = getReviews();
  reviews.push(review);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

export function updateReview(reviewId: string, updates: Partial<Review>): void {
  const reviews = getReviews();
  const index = reviews.findIndex(r => r.id === reviewId);
  if (index !== -1) {
    reviews[index] = { ...reviews[index], ...updates };
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
  }
}

export function deleteReview(reviewId: string): void {
  const reviews = getReviews().filter(r => r.id !== reviewId);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

export function restoreReview(review: Review): void {
  const reviews = getReviews();
  reviews.push(review);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

// Helper function to save all reviews at once
export function saveReviews(reviews: Review[]): void {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}