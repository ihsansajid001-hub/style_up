import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../lib/cart-context';
import { toast } from 'sonner';

interface ShoppingCartPageProps {
  onNavigate: (page: string) => void;
}

export function ShoppingCartPage({ onNavigate }: ShoppingCartPageProps) {
  const { items, updateQuantity, removeItem, total, itemCount } = useCart();

  const handleRemoveItem = (cartItemId: string, productName: string) => {
    removeItem(cartItemId);
    toast.success(`${productName} removed from cart`);
  };

  const handleUpdateQuantity = (cartItemId: string, newQuantity: number) => {
    updateQuantity(cartItemId, newQuantity);
  };

  const shipping = total > 100 ? 0 : 15;
  const tax = total * 0.08; // 8% tax
  const finalTotal = total + shipping + tax;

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
          <h1 
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Shopping Cart
          </h1>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </motion.div>

        {items.length === 0 ? (
          /* Empty Cart */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="bg-card rounded-2xl p-12 md:p-16 text-center border border-border"
          >
            <div className="max-w-md mx-auto">
              <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
              <h2 
                className="text-2xl md:text-3xl text-foreground mb-4"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Your cart is empty
              </h2>
              <p 
                className="text-muted-foreground mb-8"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Looks like you haven't added anything to your cart yet. Start shopping now!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center space-x-2 bg-primary text-primary-foreground px-8 py-4 rounded-lg"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                <span>Start Shopping</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  className="bg-card rounded-xl p-4 md:p-6 border border-border hover:border-primary/50 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Product Image */}
                    <div className="w-full sm:w-32 h-40 sm:h-32 flex-shrink-0 bg-secondary rounded-lg overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 
                            className="text-lg md:text-xl text-foreground mb-1"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            {item.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <span 
                              className="capitalize"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {item.category}
                            </span>
                            {item.selectedSize && (
                              <>
                                <span>•</span>
                                <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                  Size: {item.selectedSize}
                                </span>
                              </>
                            )}
                            {item.selectedColor && (
                              <>
                                <span>•</span>
                                <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                                  Color: {item.selectedColor}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveItem(item.cartItemId, item.name)}
                          className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center border-2 border-border rounded-lg">
                          <button
                            onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity - 1)}
                            className="px-3 py-2 hover:bg-secondary transition-colors"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4 text-foreground" />
                          </button>
                          <span 
                            className="px-4 py-2 text-foreground min-w-[50px] text-center"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity + 1)}
                            className="px-3 py-2 hover:bg-secondary transition-colors"
                          >
                            <Plus className="w-4 h-4 text-foreground" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p 
                            className="text-xl md:text-2xl text-foreground"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                          <p 
                            className="text-sm text-muted-foreground"
                            style={{ fontFamily: 'Cormorant Garamond, serif' }}
                          >
                            ${item.price.toFixed(2)} each
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Continue Shopping Button */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                onClick={() => onNavigate('shop')}
                className="w-full py-4 text-primary hover:text-primary/80 transition-colors border-2 border-dashed border-border hover:border-primary/50 rounded-lg"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                + Continue Shopping
              </motion.button>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="bg-card rounded-xl p-6 border border-border sticky top-24 space-y-6"
              >
                <h2 
                  className="text-2xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Order Summary
                </h2>

                {/* Promo Code */}
                <div>
                  <label 
                    className="block text-sm text-muted-foreground mb-2"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Promo Code
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Enter code"
                      className="flex-1 px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                    <button
                      className="px-4 py-3 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 pt-4 border-t border-border">
                  <div className="flex justify-between text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Subtotal</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      ${total.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Shipping
                      {total > 100 && (
                        <span className="ml-2 text-xs text-green-600">(Free)</span>
                      )}
                    </span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="flex justify-between text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Tax (8%)</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      ${tax.toFixed(2)}
                    </span>
                  </div>

                  {total <= 100 && (
                    <div className="p-3 bg-primary/10 rounded-lg text-sm text-primary">
                      <Tag className="w-4 h-4 inline mr-2" />
                      <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        Add ${(100 - total).toFixed(2)} more for free shipping!
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-lg text-foreground pt-3 border-t border-border">
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Total</span>
                    <span 
                      className="text-2xl"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      ${finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Checkout Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate('checkout')}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-lg flex items-center justify-center space-x-2 transition-colors hover:bg-primary/90"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>

                {/* Security Note */}
                <p 
                  className="text-xs text-muted-foreground text-center"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Secure checkout • SSL encrypted
                </p>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}