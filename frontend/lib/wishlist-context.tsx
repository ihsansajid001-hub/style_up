import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './auth-context';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup/backend/api';

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  compare_price?: number;
  image: string;
  category: string;
  category_slug?: string;
  slug?: string;
  quantity?: number;
  is_active?: boolean;
  added_at?: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (id: string) => boolean;
  itemCount: number;
  clearWishlist: () => Promise<void>;
  loading: boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, token, user } = useAuth();

  // Fetch wishlist from backend
  const fetchWishlist = async () => {
    // Only fetch wishlist for customers, not suppliers or admins
    if (!isAuthenticated || !token || !user || user.accountType !== 'user') {
      setItems([]);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/wishlist/get-all.php`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success && data.data.items) {
        setItems(data.data.items);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load wishlist when user logs in (only for customers)
  useEffect(() => {
    fetchWishlist();
  }, [isAuthenticated, token, user?.accountType]);

  const addToWishlist = async (productId: string) => {
    if (!isAuthenticated || !token) {
      throw new Error('Please login to add items to wishlist');
    }

    if (user?.accountType !== 'user') {
      throw new Error('Wishlist is only available for customers');
    }

    try {
      const response = await fetch(`${API_URL}/wishlist/add.php`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ product_id: productId })
      });

      const data = await response.json();
      
      if (data.success) {
        await fetchWishlist(); // Refresh wishlist
      } else {
        throw new Error(data.message || 'Failed to add to wishlist');
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      throw error;
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (!isAuthenticated || !token || user?.accountType !== 'user') {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/wishlist/remove.php`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ product_id: productId })
      });

      const data = await response.json();
      
      if (data.success) {
        setItems(prev => prev.filter(item => item.id !== productId));
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      throw error;
    }
  };

  const isInWishlist = (id: string) => {
    return items.some(item => item.id === id);
  };

  const clearWishlist = async () => {
    if (!isAuthenticated || !token || user?.accountType !== 'user') {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/wishlist/clear.php`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setItems([]);
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      throw error;
    }
  };

  const refreshWishlist = async () => {
    await fetchWishlist();
  };

  const itemCount = items.length;

  return (
    <WishlistContext.Provider value={{
      items,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      itemCount,
      clearWishlist,
      loading,
      refreshWishlist
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
