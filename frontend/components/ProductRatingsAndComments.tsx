import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ThumbsUp, MessageCircle, Check, X } from 'lucide-react';
import { getOrders } from '../lib/data-store';
import { useAuth } from '../lib/auth-context';
import { useReviews, Rating, Comment } from '../lib/reviews-context';
import { toast } from 'sonner';

interface ProductRatingsAndCommentsProps {
  productId: string;
  productName: string;
}

export function ProductRatingsAndComments({ productId, productName }: ProductRatingsAndCommentsProps) {
  const { user } = useAuth();
  const { 
    getProductRatings, 
    getProductComments, 
    addRating, 
    addComment,
    getProductRatingStats 
  } = useReviews();
  
  // Load from context
  const ratings = getProductRatings(productId);
  const comments = getProductComments(productId);
  const ratingStats = getProductRatingStats(productId);

  const [showRatingForm, setShowRatingForm] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if user has purchased this product
  const hasPurchased = () => {
    if (!user) return false;
    const orders = getOrders().filter(order => order.userId === user.id);
    return orders.some(order => 
      order.items.some(item => item.productId === productId) &&
      (order.status === 'delivered' || order.status === 'processing' || order.status === 'shipped')
    );
  };

  // Check if user already rated this product
  const userRating = ratings.find(r => r.userId === user?.id);
  const hasRated = () => !!userRating;

  // Get user's comments
  const userComments = comments.filter(c => c.userId === user?.id);

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to rate this product');
      return;
    }

    if (hasRated()) {
      toast.error('You have already rated this product');
      return;
    }

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newRating: Rating = {
      id: 'rating_' + Date.now(),
      productId,
      userId: user.id,
      userName: user.name,
      rating,
      date: new Date().toISOString(),
      verified: hasPurchased()
    };

    // Add to context
    addRating(newRating);
    
    toast.success(
      <div className="flex items-center space-x-2">
        <Check className="w-5 h-5 text-green-600" />
        <span>Rating submitted successfully!</span>
      </div>
    );

    setRating(0);
    setShowRatingForm(false);
    setIsSubmitting(false);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to write a comment');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newComment: Comment = {
      id: 'comment_' + Date.now(),
      productId,
      userId: user.id,
      userName: user.name,
      comment: comment.trim(),
      date: new Date().toISOString(),
      verified: hasPurchased()
    };

    // Add to context
    addComment(newComment);
    
    toast.success(
      <div className="flex items-center space-x-2">
        <Check className="w-5 h-5 text-green-600" />
        <span>Comment posted successfully!</span>
      </div>
    );

    setComment('');
    setShowCommentForm(false);
    setIsSubmitting(false);
  };

  const averageRating = ratings.length > 0
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: ratings.filter(r => r.rating === star).length,
    percentage: ratings.length > 0 
      ? (ratings.filter(r => r.rating === star).length / ratings.length) * 100 
      : 0
  }));

  return (
    <div className="bg-card rounded-xl p-6 md:p-8 border border-border space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 
            className="text-3xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Ratings & Comments
          </h2>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {ratings.length} {ratings.length === 1 ? 'rating' : 'ratings'} • {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
          </p>
        </div>

        {/* Action Buttons */}
        {user && (
          <div className="flex items-center space-x-3">
            {!hasRated() && (
              <button
                onClick={() => setShowRatingForm(!showRatingForm)}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center space-x-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                <Star className="w-5 h-5" />
                <span>Rate Product</span>
              </button>
            )}
            <button
              onClick={() => setShowCommentForm(!showCommentForm)}
              className="px-6 py-3 border-2 border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors flex items-center space-x-2"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              <MessageCircle className="w-5 h-5" />
              <span>Add Comment</span>
            </button>
          </div>
        )}
      </div>

      {/* Overall Rating Summary */}
      {ratings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-border">
          {/* Average Rating */}
          <div className="text-center md:text-left">
            <div className="text-6xl text-foreground mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              {averageRating.toFixed(1)}
            </div>
            <div className="flex items-center justify-center md:justify-start space-x-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-6 h-6 ${
                    i < Math.floor(averageRating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : i < averageRating
                      ? 'fill-yellow-200 text-yellow-200'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Based on {ratings.length} {ratings.length === 1 ? 'rating' : 'ratings'}
            </p>
          </div>

          {/* Rating Distribution */}
          <div className="space-y-2">
            {ratingDistribution.map(({ star, count, percentage }) => (
              <div key={star} className="flex items-center space-x-3">
                <span className="text-sm text-foreground w-8" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {star} <Star className="inline w-3 h-3 fill-yellow-400 text-yellow-400" />
                </span>
                <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-400 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground w-12 text-right" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rating Form */}
      <AnimatePresence>
        {showRatingForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmitRating} className="bg-secondary/30 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 
                  className="text-xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Rate This Product
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRatingForm(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!hasPurchased() && (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 text-sm text-orange-600">
                  <p style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    💡 Your rating will be marked as unverified since this product hasn't been purchased yet.
                  </p>
                </div>
              )}

              <div>
                <label 
                  className="block text-sm text-foreground mb-2"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Your Rating *
                </label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= (hoverRating || rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  {rating > 0 && (
                    <span className="text-muted-foreground ml-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Very Good' : 'Excellent'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Submit Rating</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRatingForm(false);
                    setRating(0);
                  }}
                  className="px-6 py-3 border-2 border-border text-foreground rounded-lg hover:bg-secondary transition-colors"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comment Form */}
      <AnimatePresence>
        {showCommentForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmitComment} className="bg-secondary/30 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 
                  className="text-xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Write a Comment
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCommentForm(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label 
                  className="block text-sm text-foreground mb-2"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Your Comment *
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts about this product..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  required
                />
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Post Comment</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCommentForm(false);
                    setComment('');
                  }}
                  className="px-6 py-3 border-2 border-border text-foreground rounded-lg hover:bg-secondary transition-colors"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comments List */}
      <div className="space-y-6">
        <h3 
          className="text-2xl text-foreground"
          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
        >
          Comments ({comments.length})
        </h3>
        
        {comments.length === 0 ? (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p 
              className="text-xl text-muted-foreground mb-2"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              No comments yet
            </p>
            <p 
              className="text-sm text-muted-foreground"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Be the first to comment on this product!
            </p>
          </div>
        ) : (
          comments.map((comment, index) => {
            // Get this user's rating
            const userRatingForComment = ratings.find(r => r.userId === comment.userId);
            
            return (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="pb-6 border-b border-border last:border-0 last:pb-0"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span 
                        className="text-foreground font-medium"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        {comment.userName}
                      </span>
                      {comment.verified && (
                        <span className="px-2 py-0.5 bg-green-500/10 text-green-600 text-xs rounded-full flex items-center space-x-1">
                          <Check className="w-3 h-3" />
                          <span>Verified Purchase</span>
                        </span>
                      )}
                    </div>
                    {userRatingForComment && (
                      <div className="flex items-center space-x-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < userRatingForComment.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <span 
                    className="text-sm text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {new Date(comment.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <p 
                  className="text-foreground leading-relaxed"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {comment.comment}
                </p>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}