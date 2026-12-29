import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, Star, Truck, RefreshCw, Shield, ChevronLeft, ChevronRight, Minus, Plus, Check, Package } from 'lucide-react';
import { Product } from '../lib/mock-data';
import { useCart } from '../lib/cart-context';
import { useAuth } from '../lib/auth-context';
import { useReviews } from '../lib/reviews-context';
import { useWishlist } from '../lib/wishlist-context';
import { toast } from 'sonner';
import { ProductRatingsAndComments } from './ProductRatingsAndComments';
import { InfoModal } from './InfoModal';

interface ProductDetailPageProps {
  product: Product;
  onNavigate: (page: string) => void;
  onBack: () => void;
}

export function ProductDetailPage({ product, onNavigate, onBack }: ProductDetailPageProps) {
  const { addItem } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { getProductReviews } = useReviews();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [validationModalOpen, setValidationModalOpen] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  // Get real rating stats for this product
  const { stats: ratingStats } = getProductReviews(product.id);
  const isWishlisted = isInWishlist(product.id);

  const productImages = product.images?.length ? product.images : [product.image];

  // Use supplier-defined sizes and colors if available, otherwise use defaults
  const sizes = product.availableSizes && product.availableSizes.length > 0 
    ? product.availableSizes 
    : [];
    
  const colorMap: { [key: string]: string } = {
    'Black': '#000000',
    'White': '#FFFFFF',
    'Red': '#EF4444',
    'Blue': '#3B82F6',
    'Green': '#10B981',
    'Yellow': '#F59E0B',
    'Pink': '#EC4899',
    'Purple': '#A855F7',
    'Orange': '#F97316',
    'Brown': '#92400E',
    'Gray': '#6B7280',
    'Beige': '#D4C4B0'
  };
  
  const colors = product.availableColors && product.availableColors.length > 0
    ? product.availableColors.map(color => ({
        name: color,
        hex: colorMap[color] || '#808080'
      }))
    : [];

  // Real stock status from product
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = () => {
    // Check if out of stock
    if (isOutOfStock) {
      setValidationMessage('This product is currently out of stock');
      setValidationModalOpen(true);
      return;
    }
    
    // Check if user is authenticated
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      onNavigate('register');
      return;
    }

    // Check if quantity exceeds stock
    if (quantity > product.stock) {
      setValidationMessage(`Only ${product.stock} items available in stock`);
      setValidationModalOpen(true);
      return;
    }

    // Check if size is selected (only if sizes are available for this product)
    if (sizes.length > 0 && !selectedSize) {
      setValidationMessage('Please select a size before adding to cart');
      setValidationModalOpen(true);
      return;
    }

    // Check if color is selected (only if colors are available for this product)
    if (colors.length > 0 && !selectedColor) {
      setValidationMessage('Please select a color before adding to cart');
      setValidationModalOpen(true);
      return;
    }

    addItem(product, quantity, selectedSize, selectedColor);
    toast.success(
      <div className="flex items-center space-x-2">
        <Check className="w-5 h-5 text-green-600" />
        <span>Added to cart successfully!</span>
      </div>
    );
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add to wishlist');
      return;
    }

    if (user?.accountType !== 'user') {
      toast.error('Wishlist is only available for customers');
      return;
    }

    try {
      await (isWishlisted ? removeFromWishlist(product.id) : addToWishlist(product.id));
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update wishlist');
    }
  };

  const handleBuyNow = () => {
    // Check if out of stock
    if (isOutOfStock) {
      setValidationMessage('This product is currently out of stock');
      setValidationModalOpen(true);
      return;
    }
    
    // Check if user is authenticated
    if (!isAuthenticated) {
      toast.error('Please sign in to purchase items');
      onNavigate('register');
      return;
    }

    // Check if quantity exceeds stock
    if (quantity > product.stock) {
      setValidationMessage(`Only ${product.stock} items available in stock`);
      setValidationModalOpen(true);
      return;
    }

    // Check if size is selected (only if sizes are available for this product)
    if (sizes.length > 0 && !selectedSize) {
      setValidationMessage('Please select a size before purchasing');
      setValidationModalOpen(true);
      return;
    }

    // Check if color is selected (only if colors are available for this product)
    if (colors.length > 0 && !selectedColor) {
      setValidationMessage('Please select a color before purchasing');
      setValidationModalOpen(true);
      return;
    }

    // If all validations pass, add to cart and navigate
    addItem(product, quantity, selectedSize, selectedColor);
    toast.success(
      <div className="flex items-center space-x-2">
        <Check className="w-5 h-5 text-green-600" />
        <span>Added to cart successfully!</span>
      </div>
    );
    onNavigate('cart');
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  return (
    <div className="min-h-screen bg-secondary/20 py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Shop</span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            {/* Main Image */}
            <div className="relative bg-card rounded-2xl overflow-hidden border border-border aspect-square">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={productImages[currentImageIndex]}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              {/* Navigation Arrows */}
              {productImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-foreground" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-foreground" />
                  </button>
                </>
              )}

              {/* Wishlist Button */}
              <button
                onClick={handleWishlist}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
              >
                <Heart
                  className={`w-5 h-5 transition-colors ${
                    isWishlisted ? 'fill-red-500 text-red-500' : 'text-foreground'
                  }`}
                />
              </button>

              {/* Stock Badge */}
              {isOutOfStock ? (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-red-500/10 text-red-600 text-sm backdrop-blur-sm">
                  Out of Stock
                </div>
              ) : isLowStock ? (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 text-sm backdrop-blur-sm">
                  Low Stock
                </div>
              ) : (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-green-500/10 text-green-600 text-sm backdrop-blur-sm">
                  In Stock
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            <div className="grid grid-cols-4 gap-3">
              {productImages.length > 1 && productImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    currentImageIndex === index
                      ? 'border-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* Title and Rating */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span 
                  className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full capitalize"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {product.category}
                </span>
                {isLowStock && (
                  <span className="px-3 py-1 bg-orange-500/10 text-orange-600 text-sm rounded-full">
                    Low Stock
                  </span>
                )}
              </div>
              
              <h1 
                className="text-3xl md:text-4xl lg:text-5xl text-foreground mb-4"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                {product.name}
              </h1>

              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(ratingStats.averageRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span 
                  className="text-muted-foreground"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {ratingStats.totalReviews > 0 
                    ? `${ratingStats.averageRating.toFixed(1)} (${ratingStats.totalReviews} ${ratingStats.totalReviews === 1 ? 'review' : 'reviews'})`
                    : 'No reviews yet'
                  }
                </span>
              </div>

              <div className="flex items-baseline space-x-3 mb-6">
                <span 
                  className="text-4xl md:text-5xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  €{product.price.toFixed(2)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span 
                      className="text-xl text-muted-foreground line-through"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    >
                      €{product.originalPrice.toFixed(2)}
                    </span>
                    <span className="px-2 py-1 bg-red-500/10 text-red-600 text-sm rounded">
                      -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <p 
                className="text-muted-foreground text-base leading-relaxed"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                {product.description}
              </p>
            </div>

            {/* Size Selection (only show if sizes are available) */}
            {sizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label 
                    className="text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Select Size
                  </label>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-3 rounded-lg border-2 transition-all ${
                        selectedSize === size
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border hover:border-primary/50 text-foreground'
                      }`}
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection (only show if colors are available) */}
            {colors.length > 0 && (
              <div>
                <label 
                  className="block text-foreground mb-3"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Select Color {selectedColor && <span className="text-muted-foreground">- {selectedColor}</span>}
                </label>
                <div className="flex items-center space-x-3">
                  {colors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color.name)}
                      className={`w-12 h-12 rounded-full border-2 transition-all ${
                        selectedColor === color.name
                          ? 'border-primary scale-110'
                          : 'border-border hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    >
                      {color.hex === '#FFFFFF' && (
                        <div className="w-full h-full rounded-full border border-gray-200" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label 
                className="block text-foreground mb-3"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Quantity
              </label>
              <div className="flex items-center space-x-4">
                <div className="flex items-center border-2 border-border rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-3 hover:bg-secondary transition-colors"
                  >
                    <Minus className="w-5 h-5 text-foreground" />
                  </button>
                  <span 
                    className="px-6 py-3 text-foreground min-w-[60px] text-center"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-3 hover:bg-secondary transition-colors"
                  >
                    <Plus className="w-5 h-5 text-foreground" />
                  </button>
                </div>
                <span 
                  className={`text-sm ${isOutOfStock ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {isOutOfStock ? 'Out of Stock' : `${product.stock} pieces available`}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Show Out of Stock button when product is unavailable */}
              {isOutOfStock ? (
                <button
                  disabled
                  className="w-full bg-gray-400 text-white py-4 rounded-lg flex items-center justify-center space-x-2 cursor-not-allowed opacity-75"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  <Package className="w-5 h-5" />
                  <span>Out of Stock</span>
                </button>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddToCart}
                    className="w-full bg-primary text-primary-foreground py-4 rounded-lg flex items-center justify-center space-x-2 transition-colors hover:bg-primary/90"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Add to Cart - €{(product.price * quantity).toFixed(2)}</span>
                  </motion.button>

                  <button
                    onClick={handleBuyNow}
                    className="w-full border-2 border-primary text-primary py-4 rounded-lg hover:bg-primary/10 transition-colors"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Buy Now
                  </button>
                </>
              )}
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-border">
              <div className="flex items-center space-x-3">
                <Truck className="w-6 h-6 text-primary" />
                <div>
                  <p 
                    className="text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Free Shipping
                  </p>
                  <p 
                    className="text-xs text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    On orders over €100
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <RefreshCw className="w-6 h-6 text-primary" />
                <div>
                  <p 
                    className="text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Easy Returns
                  </p>
                  <p 
                    className="text-xs text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Contact us to return an item
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Shield className="w-6 h-6 text-primary" />
                <div>
                  <p 
                    className="text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Demo Store
                  </p>
                  <p 
                    className="text-xs text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    No real payment is taken
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Product Reviews */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-12"
        >
          <ProductRatingsAndComments productId={product.id} />
        </motion.div>
      </div>

      {/* Validation Modal */}
      <InfoModal
        isOpen={validationModalOpen}
        onClose={() => setValidationModalOpen(false)}
        title="Selection Required"
        message={validationMessage}
        type="warning"
      />
    </div>
  );
}