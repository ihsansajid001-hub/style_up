import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { API_URL } from './config';
import { useAuth } from './auth-context';
import { serverDate } from './dates';

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean; // The customer bought this product
  isMine: boolean;
}

interface ProductReviews {
  reviews: Review[];
  stats: {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [stars: number]: number };
  };
}

interface ReviewsContextType {
  getProductReviews: (productId: string) => ProductReviews;
  loadReviews: (productId: string) => Promise<void>;
  addReview: (productId: string, rating: number, comment: string) => Promise<void>;
}

const NO_REVIEWS: ProductReviews = {
  reviews: [],
  stats: { averageRating: 0, totalReviews: 0, ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
};

const ReviewsContext = createContext<ReviewsContextType | undefined>(undefined);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [byProduct, setByProduct] = useState<{ [productId: string]: ProductReviews }>({});

  const request = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_URL}/products/${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.message || 'Failed to load reviews');
    return data.data;
  }, [token]);

  const loadReviews = useCallback(async (productId: string) => {
    const data = await request(`get-reviews.php?product_id=${encodeURIComponent(productId)}`);
    const productReviews: ProductReviews = {
      reviews: data.reviews.map((review: any) => ({
        id: String(review.review_id),
        userName: review.customer_name,
        rating: review.rating,
        comment: review.comment || '',
        date: serverDate(review.created_at),
        verified: review.verified,
        isMine: review.is_mine,
      })),
      stats: {
        averageRating: data.stats.average_rating,
        totalReviews: data.stats.total_reviews,
        ratingDistribution: data.stats.rating_breakdown,
      },
    };
    setByProduct(current => ({ ...current, [productId]: productReviews }));
  }, [request]);

  const addReview = async (productId: string, rating: number, comment: string) => {
    await request('add-review.php', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, rating, comment }),
    });
    await loadReviews(productId);
  };

  const getProductReviews = (productId: string) => byProduct[productId] || NO_REVIEWS;

  return (
    <ReviewsContext.Provider value={{ getProductReviews, loadReviews, addReview }}>
      {children}
    </ReviewsContext.Provider>
  );
}

export function useReviews() {
  const context = useContext(ReviewsContext);
  if (context === undefined) {
    throw new Error('useReviews must be used within a ReviewsProvider');
  }
  return context;
}
