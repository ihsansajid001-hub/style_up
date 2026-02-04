import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { productSyncService } from './product-sync-service';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup/backend/api';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  rating: number;
  image: string;
  description: string;
  stock: number;
  availableColors?: string[];
  availableSizes?: string[];
  supplierId?: string;
}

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
      console.log('🔄 Product created - checking if approved for public view');
      fetchProducts();
    });
    
    const unsubscribeUpdated = productSyncService.on('product-updated', () => {
      console.log('🔄 Product updated - refreshing public view');
      fetchProducts();
    });
    
    const unsubscribeDeleted = productSyncService.on('product-deleted', () => {
      console.log('🔄 Product deleted - refreshing public view');
      fetchProducts();
    });
    
    const unsubscribeApproved = productSyncService.on('product-approved', () => {
      console.log('🔄 Product approved - adding to public view');
      fetchProducts();
    });
    
    const unsubscribeRejected = productSyncService.on('product-rejected', () => {
      console.log('🔄 Product rejected - removing from public view');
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
