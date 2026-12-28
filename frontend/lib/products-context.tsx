import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { productSyncService } from './product-sync-service';
import { API_URL } from './config';
import type { Product } from './mock-data';

// Colours and sizes are stored as a comma separated list
const toList = (value?: string | null) => (value ? value.split(',').map(part => part.trim()).filter(Boolean) : []);

export type { Product };

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  error: string | null;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_URL}/products/get-all.php?status=ACTIVE&approval_status=APPROVED`);
      const data = await response.json();
      
      if (data.success && data.data) {
        // Transform backend data to frontend format
        const transformedProducts: Product[] = data.data.map((p: any) => ({
          id: p.product_id.toString(),
          name: p.product_name,
          price: parseFloat(p.price),
          category: p.category_name?.toLowerCase() || 'uncategorized',
          rating: parseFloat(p.avg_rating) || 0,
          image: p.main_image || p.images?.[0] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500',
          description: p.description || '',
          stock: parseInt(p.stock_quantity) || 0,
          images: p.images?.length ? p.images : undefined,
          originalPrice: parseFloat(p.original_price) || undefined,
          discountPercentage: parseFloat(p.discount_percentage) || undefined,
          reviewCount: p.review_count || 0,
          availableColors: toList(p.color),
          availableSizes: toList(p.size),
          supplierId: p.supplier_id?.toString()
        }));
        
        setProducts(transformedProducts);
      } else {
        setError(data.message || 'Failed to load products');
      }
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    
    // Subscribe to product sync events - only refresh for approved products
    const unsubscribeCreated = productSyncService.on('product-created', () => {
      fetchProducts();
    });
    
    const unsubscribeUpdated = productSyncService.on('product-updated', () => {
      fetchProducts();
    });
    
    const unsubscribeDeleted = productSyncService.on('product-deleted', () => {
      fetchProducts();
    });
    
    const unsubscribeApproved = productSyncService.on('product-approved', () => {
      fetchProducts();
    });
    
    const unsubscribeRejected = productSyncService.on('product-rejected', () => {
      fetchProducts();
    });
    
    // Cleanup
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribeDeleted();
      unsubscribeApproved();
      unsubscribeRejected();
    };
  }, []);

  const refreshProducts = async () => {
    await fetchProducts();
  };

  return (
    <ProductsContext.Provider value={{ products, loading, error, refreshProducts }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
}
