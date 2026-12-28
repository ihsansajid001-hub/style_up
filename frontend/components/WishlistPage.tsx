import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, ArrowLeft } from 'lucide-react';
import { useWishlist, type WishlistItem } from '../lib/wishlist-context';
import { useCart } from '../lib/cart-context';
import { useAuth } from '../lib/auth-context';
import { toast } from 'sonner';

interface WishlistPageProps {
  onNavigate: (page: string) => void;
}

export function WishlistPage({ onNavigate }: WishlistPageProps) {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const handleAddToCart = (item: WishlistItem) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      onNavigate('login');
      return;
    }

    addItem({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      image: item.image,
      category: item.category,
      rating: 0,
      description: '',
      stock: item.quantity ?? 0
    });
    toast.success(`${item.name} added to cart!`);
  };

  const handleRemove = async (id: string, name: string) => {
    try {
      await removeFromWishlist(id);
      toast.success(`${name} removed from wishlist`);
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  const handleClearAll = async () => {
    try {
      await clearWishlist();
      toast.success('Wishlist cleared');
    } catch (error) {
      toast.error('Failed to clear wishlist');
    }
  };

  return (
    <div className="min-h-screen bg-secondary/20 py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <button
            onClick={() => onNavigate('profile')}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Profile</span>
          </button>

          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 
                className="text-4xl md:text-5xl text-foreground mb-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                My Wishlist
              </h1>
              <p 
                className="text-muted-foreground"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {items.length} {items.length === 1 ? 'item' : 'items'} saved
              </p>
            </div>
            {items.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-destructive hover:text-destructive/80 transition-colors"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Clear All
              </button>
            )}
          </div>
        </motion.div>

        {/* Wishlist Items */}
        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="bg-card rounded-xl p-12 border border-border text-center"
          >
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 
              className="text-2xl text-foreground mb-2"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Your Wishlist is Empty
            </h2>
            <p 
              className="text-muted-foreground mb-6"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Save items you love to your wishlist and shop them later
            </p>
            <button
              onClick={() => onNavigate('home')}
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Start Shopping
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="bg-card rounded-xl overflow-hidden border border-border group hover:border-primary/50 transition-all"
              >
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <button
                    onClick={() => handleRemove(item.id, item.name)}
                    className="absolute top-3 right-3 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-destructive hover:bg-destructive hover:text-white transition-all shadow-lg"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 
                    className="text-lg text-foreground mb-2 line-clamp-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {item.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span 
                      className="text-xl text-primary"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      ${item.price}
                    </span>
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
