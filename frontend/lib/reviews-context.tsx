import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Rating {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  date: string;
  verified: boolean;
}

export interface Comment {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  comment: string;
  date: string;
  verified: boolean;
}

interface ReviewsContextType {
  ratings: Rating[];
  comments: Comment[];
  addRating: (rating: Rating) => void;
  addComment: (comment: Comment) => void;
  getProductRatings: (productId: string) => Rating[];
  getProductComments: (productId: string) => Comment[];
  getProductRatingStats: (productId: string) => {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [key: number]: number };
  };
}

const ReviewsContext = createContext<ReviewsContextType | undefined>(undefined);

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [ratings, setRatings] = useState<Rating[]>(() => {
    const stored = localStorage.getItem('styleup_product_ratings');
    return stored ? JSON.parse(stored) : [];
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const stored = localStorage.getItem('styleup_product_comments');
    return stored ? JSON.parse(stored) : [];
  });

  // Save to localStorage whenever ratings or comments change
  useEffect(() => {
    localStorage.setItem('styleup_product_ratings', JSON.stringify(ratings));
  }, [ratings]);

  useEffect(() => {
    localStorage.setItem('styleup_product_comments', JSON.stringify(comments));
  }, [comments]);

  const addRating = (rating: Rating) => {
    setRatings(prev => [...prev, rating]);
  };

  const addComment = (comment: Comment) => {
    setComments(prev => [...prev, comment]);
  };

  const getProductRatings = (productId: string) => {
    return ratings.filter(r => r.productId === productId);
  };

  const getProductComments = (productId: string) => {
    return comments.filter(c => c.productId === productId);
  };

  const getProductRatingStats = (productId: string) => {
    const productRatings = getProductRatings(productId);
    const totalReviews = productRatings.length;
    
    if (totalReviews === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    }

    const sum = productRatings.reduce((acc, r) => acc + r.rating, 0);
    const averageRating = sum / totalReviews;

    const ratingDistribution = productRatings.reduce((acc, r) => {
      acc[r.rating] = (acc[r.rating] || 0) + 1;
      return acc;
    }, {} as { [key: number]: number });

    // Fill in missing ratings with 0
    for (let i = 1; i <= 5; i++) {
      if (!ratingDistribution[i]) {
        ratingDistribution[i] = 0;
      }
    }

    return {
      averageRating,
      totalReviews,
      ratingDistribution
    };
  };

  return (
    <ReviewsContext.Provider value={{
      ratings,
      comments,
      addRating,
      addComment,
      getProductRatings,
      getProductComments,
      getProductRatingStats
    }}>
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
