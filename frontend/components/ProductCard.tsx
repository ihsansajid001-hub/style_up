import { motion } from 'framer-motion';
import { Star, ShoppingCart, Check, Heart, Package, AlertCircle } from 'lucide-react';
import { Product } from '../lib/mock-data';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/cart-context';
import { useAuth } from '../lib/auth-context';
import { useWishlist } from '../lib/wishlist-context';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  index: number;
  onProductSelect?: (product: Product) => void;
  onProductClick?: (product: Product) => void;
  onNavigate?: (page: string) => void;
}

export function ProductCard({ product, index, onProductSelect, onProductClick, onNavigate }: ProductCardProps) {
  const { addItem } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering product detail view
    
    // Check if user is authenticated
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      if (onNavigate) {
        onNavigate('register');
      }
      return;
    }

    // If product has colors or sizes, open detail modal instead
    if ((product.availableColors && product.availableColors.length > 0) || 
        (product.availableSizes && product.availableSizes.length > 0)) {
      // Trigger product detail modal
      if (onProductClick) {
        onProductClick(product);
      } else if (onProductSelect) {
        onProductSelect(product);
      }
      toast.info('Please select color and size');
      return;
    }
    
    // For products without variants, add directly to cart
    addItem(product, 1);
    
    toast.success(
      <div className="flex items-center space-x-2">
        <Check className="w-5 h-5 text-green-600" />
        <span>Added to cart successfully!</span>
      </div>
    );
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering product detail view
    
    // Check if user is authenticated
    if (!isAuthenticated) {
      toast.error('Please sign in to use wishlist');
      if (onNavigate) {
        onNavigate('register');
      }
      return;
    }

    // Check if user is a customer (not supplier)
    if (user?.accountType !== 'user') {
      toast.error('Wishlist is only available for customers');
      return;
    }
    
    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product.id);
        toast.success('Added to wishlist');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update wishlist');
    }
  };

  const inWishlist = isInWishlist(product.id);
  const isOutOfStock = product.stock === 0;
  const isCustomer = user?.accountType === 'user';
  const isLowStock = product.stock > 0 && product.stock <= 5;
  
  const handleProductClick = () => {
    if (onProductClick) {
      onProductClick(product);
    } else if (onProductSelect) {
      onProductSelect(product);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group cursor-pointer"
      onClick={handleProductClick}
    >
      <div className="bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 border border-border relative">
        {/* Image Container */}
        <div className="relative overflow-hidden aspect-square">
          <ImageWithFallback
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500 ${
              isOutOfStock ? 'grayscale' : ''
            }`}
          />
          
          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-20">
              <div className="text-center">
                <Package className="w-12 h-12 text-white/90 mx-auto mb-2" />
                <p className="text-white text-xl font-semibold tracking-wider" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  OUT OF STOCK
                </p>
              </div>
            </div>
          )}
          
          {/* Wishlist Button (Top Right) - Only show for customers */}
          {isCustomer && (
            <button
              onClick={handleToggleWishlist}
              className="absolute top-3 right-3 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-all shadow-lg z-10"
            >
              <Heart 
                className={`w-5 h-5 transition-all ${
                  inWishlist 
                    ? 'text-red-600 fill-red-600' 
                    : 'text-muted-foreground hover:text-red-600'
                }`} 
              />
            </button>
          )}
          
          {/* Overlay on Hover - Only show if not out of stock */}
          {!isOutOfStock && (
            <motion.div
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
              className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end justify-center p-6"
            >
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddToCart}
                  className="bg-background text-foreground px-6 py-2 rounded-full flex items-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-5 space-y-3">
          <h3 className="text-lg text-foreground truncate group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {product.description}
          </p>

          {/* Rating */}
          <div className="flex items-center space-x-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.rating)
                    ? 'text-primary fill-primary'
                    : 'text-muted-foreground'
                }`}
              />
            ))}
            <span className="text-sm text-muted-foreground ml-2">
              {product.rating}
            </span>
          </div>

          {/* Price and Category */}
          <div className="flex items-center justify-between pt-2">
            <span className={`text-2xl ${isOutOfStock ? 'text-muted-foreground' : 'text-primary'}`}>
              ${product.price}
            </span>
            <span className="text-xs text-muted-foreground uppercase tracking-wide">
              {product.category}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}