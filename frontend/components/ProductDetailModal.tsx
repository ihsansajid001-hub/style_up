import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Heart, Star, Package, Minus, Plus, Check, Palette, Ruler } from 'lucide-react';
import { Product } from '../lib/mock-data';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useCart } from '../lib/cart-context';
import { useAuth } from '../lib/auth-context';
import { useWishlist } from '../lib/wishlist-context';
import { toast } from 'sonner';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onNavigate?: (page: string) => void;
}

export function ProductDetailModal({ product, onClose, onNavigate }: ProductDetailModalProps) {
  const { addItem } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const hasColors = product.availableColors && product.availableColors.length > 0;
  const hasSizes = product.availableSizes && product.availableSizes.length > 0;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const inWishlist = isInWishlist(product.id);

  // Set default selections when modal opens
  if (hasColors && !selectedColor) {
    setSelectedColor(product.availableColors![0]);
  }
  if (hasSizes && !selectedSize) {
    setSelectedSize(product.availableSizes![0]);
  }

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      if (onNavigate) {
        onClose();
        onNavigate('register');
      }
      return;
    }

    if (isOutOfStock) {
      toast.error('This product is out of stock');
      return;
    }

    // Validate required selections
    if (hasColors && !selectedColor) {
      toast.error('Please select a color');
      return;
    }
    if (hasSizes && !selectedSize) {
      toast.error('Please select a size');
      return;
    }

    addItem(product, quantity, selectedSize || undefined, selectedColor || undefined);
    
    toast.success(
      <div className="flex items-center space-x-2">
        <Check className="w-5 h-5 text-green-600" />
        <span>Added to cart successfully!</span>
      </div>
    );
    
    onClose();
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to use wishlist');
      if (onNavigate) {
        onClose();
        onNavigate('register');
      }
      return;
    }

    if (user?.accountType !== 'user') {
      toast.error('Wishlist is only available for customers');
      return;
    }
    
    try {
      if (inWishlist) {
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

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-card rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="grid md:grid-cols-2 gap-6 p-6 md:p-8">
            {/* Left: Product Image */}
            <div className="relative">
              <button
                onClick={onClose}
                className="absolute top-0 right-0 z-10 p-2 bg-background rounded-full shadow-lg hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="relative overflow-hidden rounded-xl aspect-square">
                <ImageWithFallback
                  src={product.image}
                  alt={product.name}
                  className={`w-full h-full object-cover ${isOutOfStock ? 'grayscale' : ''}`}
                />
                
                {isOutOfStock && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                    <div className="text-center">
                      <Package className="w-12 h-12 text-white/90 mx-auto mb-2" />
                      <p className="text-white text-xl font-semibold tracking-wider" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                        OUT OF STOCK
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Stock Warning */}
              {isLowStock && !isOutOfStock && (
                <div className="mt-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center space-x-2">
                  <Package className="w-5 h-5 text-destructive" />
                  <span className="text-sm text-destructive font-medium">
                    Only {product.stock} left in stock!
                  </span>
                </div>
              )}
            </div>

            {/* Right: Product Details */}
            <div className="space-y-6">
              {/* Header */}
              <div>
                <span className="text-sm text-muted-foreground uppercase tracking-wide">
                  {product.category}
                </span>
                <h2 
                  className="text-3xl md:text-4xl text-foreground mt-2"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {product.name}
                </h2>
                
                {/* Rating */}
                <div className="flex items-center space-x-1 mt-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating)
                          ? 'text-primary fill-primary'
                          : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                  <span className="text-sm text-muted-foreground ml-2">
                    {product.reviewCount ? `${product.rating} (${product.reviewCount})` : 'No reviews yet'}
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <span 
                  className={`text-4xl ${isOutOfStock ? 'text-muted-foreground' : 'text-primary'}`}
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  €{product.price}
                </span>
                <span className={`text-sm ${isOutOfStock ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>
                  {isOutOfStock ? 'Out of Stock' : `Stock: ${product.stock}`}
                </span>
              </div>

              {/* Description */}
              <div>
                <p className="text-muted-foreground leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Color Selection */}
              {hasColors && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Palette className="w-5 h-5 text-primary" />
                    <label className="text-sm font-medium text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      Select Color
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {product.availableColors!.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-6 py-3 rounded-lg border-2 transition-all ${
                          selectedColor === color
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50 text-muted-foreground'
                        }`}
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              {hasSizes && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Ruler className="w-5 h-5 text-primary" />
                    <label className="text-sm font-medium text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      Select Size
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {product.availableSizes!.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-6 py-3 rounded-lg border-2 transition-all ${
                          selectedSize === size
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50 text-muted-foreground'
                        }`}
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                  Quantity
                </label>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="w-10 h-10 rounded-lg border-2 border-border hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-xl font-medium w-12 text-center">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stock || isOutOfStock}
                    className="w-10 h-10 rounded-lg border-2 border-border hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <motion.button
                  whileHover={{ scale: isOutOfStock ? 1 : 1.02 }}
                  whileTap={{ scale: isOutOfStock ? 1 : 0.98 }}
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="flex-1 bg-primary text-primary-foreground py-4 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
                </motion.button>

                {/* Wishlist Button - Only show for customers */}
                {user?.accountType === 'user' && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleToggleWishlist}
                    className={`w-14 h-14 rounded-lg flex items-center justify-center transition-all shadow-lg ${
                      inWishlist
                        ? 'bg-red-600 text-white'
                        : 'bg-secondary text-foreground hover:bg-secondary/80'
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${inWishlist ? 'fill-white' : ''}`} />
                  </motion.button>
                )}
              </div>

              {/* Selected Summary */}
              {(hasColors || hasSizes) && (
                <div className="p-4 bg-secondary/50 rounded-lg space-y-2">
                  <p className="text-sm text-muted-foreground">Your Selection:</p>
                  <div className="flex flex-wrap gap-3">
                    {hasColors && selectedColor && (
                      <span className="inline-flex items-center space-x-1 text-sm">
                        <Palette className="w-4 h-4 text-primary" />
                        <span className="font-medium">{selectedColor}</span>
                      </span>
                    )}
                    {hasSizes && selectedSize && (
                      <span className="inline-flex items-center space-x-1 text-sm">
                        <Ruler className="w-4 h-4 text-primary" />
                        <span className="font-medium">{selectedSize}</span>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
