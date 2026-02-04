/**
 * Unified Product Sync Service
 * Ensures all dashboards (Admin, Supplier, Public) stay in sync with the database
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';

// Event emitter for cross-component updates
type ProductEventType = 'product-created' | 'product-updated' | 'product-deleted' | 'product-approved' | 'product-rejected';
type ProductEventListener = (data: any) => void;

class ProductSyncService {
  private listeners: Map<ProductEventType, Set<ProductEventListener>> = new Map();
  private refreshInterval: number | null = null;
  private lastSync: number = 0;
  
  constructor() {
    // Initialize event listeners
    ['product-created', 'product-updated', 'product-deleted', 'product-approved', 'product-rejected'].forEach(event => {
      this.listeners.set(event as ProductEventType, new Set());
    });
  }

  /**
   * Subscribe to product events
   */
  on(event: ProductEventType, callback: ProductEventListener) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.add(callback);
    }
    
    // Return unsubscribe function
    return () => {
      const listeners = this.listeners.get(event);
      if (listeners) {
        listeners.delete(callback);
      }
    };
  }

  /**
   * Emit product event to all listeners
   */
  private emit(event: ProductEventType, data: any) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }

  /**
   * Start auto-refresh (polls database every X seconds)
   */
  startAutoRefresh(intervalMs: number = 5000) {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
    
    this.refreshInterval = window.setInterval(() => {
      this.emit('product-updated', { timestamp: Date.now() });
    }, intervalMs);
  }

  /**
   * Stop auto-refresh
   */
  stopAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  /**
   * Notify that a product was created
   */
  notifyProductCreated(product: any) {
    this.emit('product-created', product);
    this.lastSync = Date.now();
  }

  /**
   * Notify that a product was updated
   */
  notifyProductUpdated(product: any) {
    this.emit('product-updated', product);
    this.lastSync = Date.now();
  }

  /**
   * Notify that a product was deleted
   */
  notifyProductDeleted(productId: string) {
    this.emit('product-deleted', { id: productId });
    this.lastSync = Date.now();
  }

  /**
   * Notify that a product was approved
   */
  notifyProductApproved(productId: string) {
    this.emit('product-approved', { id: productId });
    this.lastSync = Date.now();
  }

  /**
   * Notify that a product was rejected
   */
  notifyProductRejected(productId: string) {
    this.emit('product-rejected', { id: productId });
    this.lastSync = Date.now();
  }

  /**
   * Get last sync timestamp
   */
  getLastSync(): number {
    return this.lastSync;
  }

  /**
   * Force refresh all dashboards
   */
  forceRefresh() {
    this.emit('product-updated', { timestamp: Date.now(), forced: true });
  }
}

// Singleton instance
export const productSyncService = new ProductSyncService();

// Export for use in components
export default productSyncService;
