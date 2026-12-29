import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, Check, ChevronLeft, Lock, Truck, Trash2, Star, Edit2 } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useCart } from '../lib/cart-context';
import { toast } from 'sonner';
import { calculatePricing } from '../lib/pricing';
import { createOrder, getPaymentMethods, cancelPayment, OPEN_PAYMENT } from '../lib/order-api-service';
import {
  getAllAddresses,
  createAddress,
  updateAddress,
  deleteAddress as deleteAddressAPI,
  setDefaultAddress,
  type Address
} from '../lib/address-api-service';
import { AddressModal } from './AddressModal';

type PaymentChoice = 'STRIPE' | 'CASH_ON_DELIVERY';

// The guest form survives the trip to the payment page, but not closing the browser
const GUEST_FORM = 'styleup_guest_form';
const emptyGuest = { name: '', email: '', phone: '', address_line: '', postal_code: '', city: '', country: 'Belgium' };

const guestFields: Array<{ name: keyof typeof emptyGuest; label: string; type?: string; autoComplete: string; required?: boolean; wide?: boolean }> = [
  { name: 'name', label: 'Full name', autoComplete: 'name', required: true, wide: true },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', required: true },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', autoComplete: 'tel' },
  { name: 'address_line', label: 'Street and number', autoComplete: 'street-address', required: true, wide: true },
  { name: 'postal_code', label: 'Postal code', autoComplete: 'postal-code', required: true },
  { name: 'city', label: 'City', autoComplete: 'address-level2', required: true },
  { name: 'country', label: 'Country', autoComplete: 'country-name', required: true, wide: true },
];

interface CheckoutPageProps {
  onNavigate: (page: string) => void;
}

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Confirmation
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);
  const [stripeReady, setStripeReady] = useState<boolean | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>('STRIPE');
  const [guest, setGuest] = useState(() => {
    try {
      return { ...emptyGuest, ...JSON.parse(sessionStorage.getItem(GUEST_FORM) || '{}') };
    } catch {
      return emptyGuest;
    }
  });

  const { shipping, tax, total: finalTotal } = calculatePricing(total);

  useEffect(() => {
    if (user) loadAddresses();
  }, [user?.id]);

  useEffect(() => {
    getPaymentMethods()
      .then(methods => {
        setStripeReady(methods.stripe);
        if (!methods.stripe) setPaymentMethod('CASH_ON_DELIVERY');
      })
      .catch(() => {
        setStripeReady(false);
        setPaymentMethod('CASH_ON_DELIVERY');
      });

    // Back from the payment page without paying: close it, so the products are free again
    const sessionId = sessionStorage.getItem(OPEN_PAYMENT);
    if (sessionId) {
      sessionStorage.removeItem(OPEN_PAYMENT);
      cancelPayment(sessionId)
        .then(result => {
          if (result.payment_status === 'COMPLETED' || result.payment_status === 'PENDING') {
            sessionStorage.setItem(OPEN_PAYMENT, sessionId);
            onNavigate(`order-confirmation?session_id=${sessionId}`);
            return;
          }
          toast.info('You did not pay, so nothing was ordered. Your cart is still here.');
        })
        .catch(() => {}); // The server closes it by itself after half an hour
    }

    // With the browser's back button this page can come back exactly as it was left
    const reload = (event: PageTransitionEvent) => event.persisted && window.location.reload();
    window.addEventListener('pageshow', reload);
    return () => window.removeEventListener('pageshow', reload);
  }, []);

  const loadAddresses = async () => {
    try {
      setIsLoadingAddresses(true);
      const fetchedAddresses = await getAllAddresses();
      setAddresses(fetchedAddresses);
      
      // Auto-select default address
      const defaultAddr = fetchedAddresses.find(addr => addr.is_default);
      if (defaultAddr) setSelectedAddress(defaultAddr);
    } catch (error: any) {
      console.error('Failed to load addresses:', error);
      toast.error('Failed to load addresses');
    } finally {
      setIsLoadingAddresses(false);
    }
  };

  const handleSaveAddress = async (addressData: Omit<Address, 'address_id' | 'user_id' | 'created_at'>) => {
    if (editingAddress) {
      await updateAddress(editingAddress.address_id!, addressData);
    } else {
      await createAddress(addressData);
    }
    await loadAddresses();
    setEditingAddress(null);
  };

  const handleDeleteAddress = async (addressId: number) => {
    if (confirm('Are you sure you want to delete this address?')) {
      try {
        await deleteAddressAPI(addressId);
        toast.success('Address deleted successfully');
        await loadAddresses();
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete address');
      }
    }
  };

  const handleSetDefaultAddress = async (addressId: number) => {
    try {
      await setDefaultAddress(addressId);
      toast.success('Default address updated');
      await loadAddresses();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update default address');
    }
  };

  const handleContinue = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (user && !selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }
    if (!user) sessionStorage.setItem(GUEST_FORM, JSON.stringify(guest));
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    if (user && !selectedAddress) return;
    setIsProcessing(true);

    try {
      const { name, email, phone, ...address } = guest;
      const { data } = await createOrder({
        items: items.map(item => ({
          product_id: parseInt(item.id),
          quantity: item.quantity
        })),
        ...(user ? { address_id: selectedAddress!.address_id } : { guest: { name, email, phone }, address }),
        shipping_method: 'Standard Shipping',
        payment_method: paymentMethod
      });

      if (data.checkout_url) {
        // The cart stays until the payment is confirmed
        sessionStorage.setItem(OPEN_PAYMENT, data.session_id);
        window.location.assign(data.checkout_url);
        return;
      }

      setOrderTotal(Number(data.total_amount));
      setOrderNumber(data.order_number);
      sessionStorage.removeItem(GUEST_FORM);
      clearCart();
      setStep(3);
      toast.success('Order placed successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to place order. Please try again.');
    }
    setIsProcessing(false);
  };

  if (items.length === 0 && step !== 3) {
    onNavigate('cart');
    return null;
  }

  return (
    <>
    <div className="min-h-screen bg-secondary/20 py-8 md:py-12 px-3 sm:px-4 md:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onNavigate('cart')}
            className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          <h1 
            className="text-4xl md:text-5xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Checkout
          </h1>

          {/* Progress Steps */}
          <div className="flex items-center space-x-4 mt-6">
            {[
              { num: 1, label: 'Shipping' },
              { num: 2, label: 'Payment' },
              { num: 3, label: 'Confirmation' }
            ].map((s, index) => (
              <div key={s.num} className="flex items-center">
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      step >= s.num
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground'
                    }`}
                  >
                    {step > s.num ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>{s.num}</span>
                    )}
                  </div>
                  <span 
                    className={`hidden sm:inline ${
                      step >= s.num ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {s.label}
                  </span>
                </div>
                {index < 2 && (
                  <div className={`w-12 md:w-24 h-0.5 mx-2 ${
                    step > s.num ? 'bg-primary' : 'bg-border'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Step 1: Shipping Address */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-card rounded-xl p-6 md:p-8 border border-border space-y-6"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <MapPin className="w-6 h-6 text-primary" />
                  <h2 
                    className="text-2xl text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Delivery Address
                  </h2>
                </div>

                {!user && (
                  <form id="guest-form" onSubmit={handleContinue} className="space-y-4">
                    <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      You can order without an account. Already have one?{' '}
                      <button type="button" onClick={() => onNavigate('login')} className="text-primary underline">Log in</button>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {guestFields.map(field => (
                        <label key={field.name} className={`block ${field.wide ? 'sm:col-span-2' : ''}`}>
                          <span className="block mb-1 text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                            {field.label}
                          </span>
                          <input
                            type={field.type || 'text'}
                            autoComplete={field.autoComplete}
                            required={field.required}
                            maxLength={field.name === 'phone' || field.name === 'postal_code' ? 20 : 100}
                            value={guest[field.name]}
                            onChange={(e) => setGuest({ ...guest, [field.name]: e.target.value })}
                            className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        </label>
                      ))}
                    </div>
                  </form>
                )}

                {user && <div className="space-y-4">
                  {isLoadingAddresses ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Loading addresses...
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground mb-4">No addresses saved yet</p>
                      <button
                        onClick={() => setIsAddressModalOpen(true)}
                        className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Add Your First Address
                      </button>
                    </div>
                  ) : (
                    <>
                      {addresses.map((address) => (
                        <div
                          key={address.address_id}
                          onClick={() => setSelectedAddress(address)}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedAddress?.address_id === address.address_id
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <span 
                                  className="text-foreground font-medium"
                                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                >
                                  {address.city}, {address.state}
                                </span>
                                {!!address.is_default && (
                                  <span className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p 
                                className="text-sm text-muted-foreground"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                {address.address_line}
                              </p>
                              <p 
                                className="text-sm text-muted-foreground"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                {address.city}, {address.state} {address.postal_code}
                              </p>
                              <p 
                                className="text-sm text-muted-foreground"
                                style={{ fontFamily: 'Cormorant Garamond, serif' }}
                              >
                                {address.country}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {!address.is_default && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSetDefaultAddress(address.address_id!);
                                  }}
                                  className="p-2 text-muted-foreground hover:text-primary transition-colors"
                                  title="Set as default"
                                >
                                  <Star className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingAddress(address);
                                  setIsAddressModalOpen(true);
                                }}
                                className="p-2 text-muted-foreground hover:text-primary transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteAddress(address.address_id!);
                                }}
                                className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              {selectedAddress?.address_id === address.address_id && (
                                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                  <Check className="w-4 h-4 text-primary-foreground" />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}

                      <button
                        onClick={() => {
                          setEditingAddress(null);
                          setIsAddressModalOpen(true);
                        }}
                        className="w-full py-4 text-primary hover:text-primary/80 transition-colors border-2 border-dashed border-border hover:border-primary/50 rounded-lg"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        + Add New Address
                      </button>
                    </>
                  )}
                </div>}

                <button
                  type={user ? 'button' : 'submit'}
                  form={user ? undefined : 'guest-form'}
                  onClick={user ? () => handleContinue() : undefined}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-lg hover:bg-primary/90 transition-colors"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Continue to Payment
                </button>
              </motion.div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-card rounded-xl p-6 md:p-8 border border-border space-y-6"
              >
                <div className="flex items-center space-x-3 mb-6">
                  <CreditCard className="w-6 h-6 text-primary" />
                  <h2 
                    className="text-2xl text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Payment Method
                  </h2>
                </div>

                {/* Payment Method Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    ...(stripeReady ? [{
                      value: 'STRIPE' as PaymentChoice,
                      label: 'Pay online',
                      desc: 'Card, Bancontact, iDEAL and other ways, on the secure page of Stripe',
                      icon: CreditCard
                    }] : []),
                    {
                      value: 'CASH_ON_DELIVERY' as PaymentChoice,
                      label: 'Cash on Delivery',
                      desc: 'Pay when you receive your order',
                      icon: Truck
                    }
                  ].map((method) => (
                    <button
                      key={method.value}
                      onClick={() => setPaymentMethod(method.value)}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        paymentMethod === method.value
                          ? 'border-primary bg-primary/5 shadow-lg'
                          : 'border-border hover:border-primary/50 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            paymentMethod === method.value ? 'bg-primary/10' : 'bg-secondary'
                          }`}>
                            <method.icon className={`w-5 h-5 ${
                              paymentMethod === method.value ? 'text-primary' : 'text-muted-foreground'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <span 
                              className={`block mb-1 ${
                                paymentMethod === method.value ? 'text-foreground' : 'text-foreground'
                              }`}
                              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                            >
                              {method.label}
                            </span>
                            <span 
                              className="text-xs text-muted-foreground"
                              style={{ fontFamily: 'Cormorant Garamond, serif' }}
                            >
                              {method.desc}
                            </span>
                          </div>
                        </div>
                        {paymentMethod === method.value && (
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                            <Check className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Security Notice */}
                {paymentMethod === 'STRIPE' && (
                  <div className="flex items-center space-x-2 p-4 bg-green-500/10 rounded-lg text-green-600">
                    <Lock className="w-5 h-5 flex-shrink-0" />
                    <span className="text-sm" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      You pay on Stripe's own page. We never see your card details. Test mode: no real money is taken.
                    </span>
                  </div>
                )}

                <button
                  onClick={handlePlaceOrder}
                  disabled={isProcessing || stripeReady === null}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Processing...</span>
                    </div>
                  ) : (
                    `${paymentMethod === 'STRIPE' ? 'Continue to payment' : 'Place Order'} - €${finalTotal.toFixed(2)}`
                  )}
                </button>
              </motion.div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card rounded-xl p-8 md:p-12 border border-border text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Check className="w-10 h-10 text-green-600" />
                </motion.div>

                <h2 
                  className="text-3xl md:text-4xl text-foreground mb-4"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Order Placed Successfully!
                </h2>

                <p 
                  className="text-muted-foreground mb-8"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Thank you for your purchase. Your order {orderNumber} of €{orderTotal.toFixed(2)} has been received.
                  {user ? 'You can follow it in your order history.' : 'Write down the order number: with it and your email address you can follow your order.'}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => onNavigate(user ? 'order-history' : `order-tracking/${orderNumber}`)}
                    className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {user ? 'View Orders' : 'Follow Order'}
                  </button>
                  <button
                    onClick={() => onNavigate('home')}
                    className="px-8 py-3 border-2 border-primary text-primary rounded-lg hover:bg-primary/10 transition-colors"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Continue Shopping
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          {step < 3 && (
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="bg-card rounded-xl p-6 border border-border sticky top-24 space-y-4"
              >
                <h3 
                  className="text-xl text-foreground mb-4"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Order Summary
                </h3>

                {/* Items */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <p 
                          className="text-sm text-foreground truncate"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          {item.name}
                        </p>
                        <p 
                          className="text-xs text-muted-foreground"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p 
                        className="text-sm text-foreground"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        €{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-2 pt-4 border-t border-border">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Subtotal</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      €{total.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Shipping</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      {shipping === 0 ? 'Free' : `€${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Tax</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      €{tax.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg text-foreground pt-2 border-t border-border">
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Total</span>
                    <span 
                      className="text-2xl"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      €{finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </div>

      {/* Address Modal */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => {
          setIsAddressModalOpen(false);
          setEditingAddress(null);
        }}
        onSave={handleSaveAddress}
        editAddress={editingAddress}
      />
    </>
  );
}