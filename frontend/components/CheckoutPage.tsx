import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, Check, ChevronLeft, Lock, Wallet, Smartphone, DollarSign, Trash2, Star, Edit2 } from 'lucide-react';
import { useAuth } from '../lib/auth-context';
import { useCart } from '../lib/cart-context';
import { toast } from 'sonner';
import { addOrder, type OrderItem } from '../lib/data-store';
import { createOrder as createOrderInHistory } from '../lib/real-orders';
import { createOrder } from '../lib/order-api-service';
import { 
  getAllPaymentMethods, 
  savePaymentMethod, 
  deletePaymentMethod,
  setDefaultPaymentMethod,
  createPayment,
  formatCardNumber,
  getPaymentTypeLabel
} from '../lib/payment-api-service';
import {
  getAllAddresses,
  createAddress,
  updateAddress,
  deleteAddress as deleteAddressAPI,
  setDefaultAddress,
  type Address
} from '../lib/address-api-service';
import { AddressModal } from './AddressModal';

interface SavedPaymentMethod {
  payment_method_id: number;
  payment_type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'CASH_ON_DELIVERY';
  card_holder_name: string;
  card_last_four?: string;
  expiry_date?: string;
  is_default: boolean;
  created_at: string;
}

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
  const [saveCard, setSaveCard] = useState(false);
  const [useSavedPaymentMethod, setUseSavedPaymentMethod] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<SavedPaymentMethod | null>(null);
  const [savedPaymentMethods, setSavedPaymentMethods] = useState<SavedPaymentMethod[]>([]);
  const [orderNumber, setOrderNumber] = useState('');
  const [isLoadingPaymentMethods, setIsLoadingPaymentMethods] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  const shipping = total > 100 ? 0 : 15;
  const tax = total * 0.08;
  const finalTotal = total + shipping + tax;

  // Load addresses and payment methods on mount
  useEffect(() => {
    loadAddresses();
    loadPaymentMethods();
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

  const loadPaymentMethods = async () => {
    try {
      setIsLoadingPaymentMethods(true);
      const methods = await getAllPaymentMethods();
      setSavedPaymentMethods(methods);
      
      // Auto-select default payment method
      const defaultMethod = methods.find(m => m.is_default);
      if (defaultMethod) {
        setSelectedPaymentMethod(defaultMethod);
        setUseSavedPaymentMethod(true);
      }
    } catch (error: any) {
      console.error('Failed to load payment methods:', error);
    } finally {
      setIsLoadingPaymentMethods(false);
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

  const handleDeletePaymentMethod = async (methodId: number) => {
    try {
      await deletePaymentMethod(methodId);
      toast.success('Payment method deleted');
      loadPaymentMethods();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete payment method');
    }
  };

  const handleSetDefaultPaymentMethod = async (methodId: number) => {
    try {
      await setDefaultPaymentMethod(methodId);
      toast.success('Default payment method updated');
      loadPaymentMethods();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update default payment method');
    }
  };

  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Format card number
    if (name === 'number') {
      const formatted = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      setCardDetails(prev => ({ ...prev, [name]: formatted }));
    }
    // Format expiry
    else if (name === 'expiry') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').substr(0, 5);
      setCardDetails(prev => ({ ...prev, [name]: formatted }));
    }
    // Format CVV
    else if (name === 'cvv') {
      const formatted = value.replace(/\D/g, '').substr(0, 3);
      setCardDetails(prev => ({ ...prev, [name]: formatted }));
    }
    else {
      setCardDetails(prev => ({ ...prev, [name]: value }));
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }

    // Validate payment method
    if (!useSavedPaymentMethod && paymentMethod === 'card') {
      if (!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv) {
        toast.error('Please fill in all card details');
        return;
      }
    }

    if (useSavedPaymentMethod && !selectedPaymentMethod) {
      toast.error('Please select a saved payment method');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Prepare order data for backend API
      const orderData = {
        items: items.map(item => ({
          product_id: parseInt(item.id),
          quantity: item.quantity,
          price: item.price
        })),
        address_id: selectedAddress.address_id, // Use the address ID from database
        shipping_method: 'Standard Shipping'
      };

      // Create order in backend database
      const response = await createOrder(orderData);

      if (response.success) {
        const orderNumber = response.data.order_number;
        const orderId = response.data.order_id;
        
        // Handle payment method saving (optional - don't block order if it fails)
        let paymentMethodId: number | null = null;
        
        if (useSavedPaymentMethod && selectedPaymentMethod) {
          // Use existing saved payment method
          paymentMethodId = selectedPaymentMethod.payment_method_id;
        } else if (saveCard && paymentMethod === 'card') {
          // Only save if user explicitly checked "Save card"
          try {
            const lastFour = cardDetails.number.replace(/\s/g, '').slice(-4);
            const savedMethod = await savePaymentMethod({
              payment_type: 'CREDIT_CARD',
              card_holder_name: cardDetails.name,
              card_last_four: lastFour,
              expiry_date: cardDetails.expiry,
              is_default: savedPaymentMethods.length === 0
            });
            paymentMethodId = savedMethod.payment_method_id;
            toast.success('💳 Payment method saved for future use!');
            loadPaymentMethods();
          } catch (error: any) {
            console.error('Failed to save payment method:', error);
            // Continue without payment method - it's optional
          }
        }

        // Create payment record (only if we have a payment method ID)
        if (paymentMethodId) {
          try {
            await createPayment({
              order_id: orderId,
              payment_method_id: paymentMethodId,
              subtotal: total,
              payment_status: 'COMPLETED'
            });
          } catch (error) {
            console.error('Failed to create payment record:', error);
            // Continue - payment record is optional
          }
        }
        
        // Also save to local storage for backward compatibility
        const orderItems: OrderItem[] = items.map(item => ({
          productId: item.id.toString(),
          productName: item.name,
          productImage: item.image,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity
        }));

        const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = 15.00;
        const tax = subtotal * 0.0875;
        const orderTotal = subtotal + shipping + tax;

        const newOrder = {
          id: 'ord_' + Date.now(),
          orderNumber: orderNumber,
          date: new Date().toISOString(),
          status: 'pending' as const,
          paymentStatus: 'paid' as const,
          items: orderItems,
          subtotal,
          shipping,
          tax,
          total: orderTotal,
          shippingAddress: {
            fullName: user.name,
            phone: user.phone || '',
            addressLine1: selectedAddress.address_line,
            addressLine2: '',
            city: selectedAddress.city,
            state: selectedAddress.state,
            zipCode: selectedAddress.postal_code,
            country: selectedAddress.country
          },
          userId: user.id
        };

        addOrder(newOrder);
        createOrderInHistory({
          userId: user.id,
          items: items.map(item => ({
            id: item.id.toString(),
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            size: item.selectedSize,
            color: item.selectedColor
          })),
          total: orderTotal,
          status: 'pending',
          paymentStatus: 'paid',
          shippingAddress: {
            name: user.name,
            address: selectedAddress.address_line,
            city: selectedAddress.city,
            zipCode: selectedAddress.postal_code,
            phone: user.phone || ''
          }
        });
        
        setOrderNumber(orderNumber);
        clearCart();
        setStep(3);
        toast.success('Order placed successfully!');
      } else {
        toast.error(response.message || 'Failed to place order');
      }
    } catch (error: any) {
      console.error('Order creation error:', error);
      toast.error(error.message || 'Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user) {
    onNavigate('login');
    return null;
  }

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

                <div className="space-y-4">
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
                                {address.is_default && (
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
                </div>

                <button
                  onClick={() => {
                    if (!selectedAddress) {
                      toast.error('Please select a delivery address');
                      return;
                    }
                    setStep(2);
                  }}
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
                    { 
                      value: 'card', 
                      label: 'Card Payment', 
                      desc: 'Visa, Mastercard, AMEX', 
                      icon: CreditCard 
                    },
                    { 
                      value: 'paypal', 
                      label: 'PayPal', 
                      desc: 'Fast & secure payment', 
                      icon: Wallet 
                    },
                    { 
                      value: 'apple', 
                      label: 'Apple Pay', 
                      desc: 'One-tap checkout', 
                      icon: Smartphone 
                    },
                    { 
                      value: 'google', 
                      label: 'Google Pay', 
                      desc: 'Quick & easy payment', 
                      icon: Smartphone 
                    },
                    { 
                      value: 'crypto', 
                      label: 'Cryptocurrency', 
                      desc: 'Bitcoin, Ethereum', 
                      icon: Wallet 
                    },
                    { 
                      value: 'cod', 
                      label: 'Cash on Delivery', 
                      desc: 'Pay when you receive', 
                      icon: DollarSign 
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

                {/* Saved Payment Methods Section */}
                {paymentMethod === 'card' && savedPaymentMethods.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <h3 
                        className="text-lg text-foreground"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        💳 Saved Payment Methods
                      </h3>
                      <button
                        onClick={() => setUseSavedPaymentMethod(!useSavedPaymentMethod)}
                        className="text-sm text-primary hover:text-primary/80 transition-colors"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        {useSavedPaymentMethod ? 'Use new card' : 'Use saved card'}
                      </button>
                    </div>

                    {useSavedPaymentMethod && (
                      <div className="space-y-3">
                        {savedPaymentMethods.map((method) => (
                          <div
                            key={method.payment_method_id}
                            onClick={() => setSelectedPaymentMethod(method)}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              selectedPaymentMethod?.payment_method_id === method.payment_method_id
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3 flex-1">
                                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                                  <CreditCard className="w-6 h-6 text-primary" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <span 
                                      className="text-foreground font-medium"
                                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                                    >
                                      {getPaymentTypeLabel(method.payment_type)}
                                    </span>
                                    {method.is_default && (
                                      <span className="flex items-center space-x-1 px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">
                                        <Star className="w-3 h-3 fill-current" />
                                        <span>Default</span>
                                      </span>
                                    )}
                                  </div>
                                  <p 
                                    className="text-sm text-muted-foreground"
                                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                  >
                                    {method.card_last_four ? formatCardNumber(method.card_last_four) : method.card_holder_name}
                                  </p>
                                  {method.expiry_date && (
                                    <p 
                                      className="text-xs text-muted-foreground"
                                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                                    >
                                      Expires {method.expiry_date}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {!method.is_default && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSetDefaultPaymentMethod(method.payment_method_id);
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
                                    if (confirm('Are you sure you want to delete this payment method?')) {
                                      handleDeletePaymentMethod(method.payment_method_id);
                                    }
                                  }}
                                  className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                                {selectedPaymentMethod?.payment_method_id === method.payment_method_id && (
                                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                    <Check className="w-4 h-4 text-primary-foreground" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Card Details Form */}
                {paymentMethod === 'card' && !useSavedPaymentMethod && (
                  <div className="space-y-4 pt-4">
                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Card Number
                      </label>
                      <input
                        type="text"
                        name="number"
                        value={cardDetails.number}
                        onChange={handleCardInputChange}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>

                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={cardDetails.name}
                        onChange={handleCardInputChange}
                        placeholder="John Doe"
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label 
                          className="block text-sm text-muted-foreground mb-2"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          name="expiry"
                          value={cardDetails.expiry}
                          onChange={handleCardInputChange}
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      </div>
                      <div>
                        <label 
                          className="block text-sm text-muted-foreground mb-2"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          CVV
                        </label>
                        <input
                          type="text"
                          name="cvv"
                          value={cardDetails.cvv}
                          onChange={handleCardInputChange}
                          placeholder="123"
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      </div>
                    </div>

                    {/* Save Payment Method Checkbox - THE FEATURE YOU ASKED FOR! */}
                    <div className="flex items-start space-x-3 p-4 bg-primary/5 rounded-lg border-2 border-primary/20">
                      <input
                        type="checkbox"
                        id="saveCard"
                        checked={saveCard}
                        onChange={(e) => setSaveCard(e.target.checked)}
                        className="w-5 h-5 mt-0.5 rounded border-border text-primary focus:ring-2 focus:ring-primary cursor-pointer"
                      />
                      <label 
                        htmlFor="saveCard" 
                        className="flex-1 cursor-pointer"
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          <span 
                            className="text-foreground font-medium"
                            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                          >
                            💾 Save this payment method for future purchases
                          </span>
                        </div>
                        <p 
                          className="text-sm text-muted-foreground"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >
                          Your card will be securely saved for faster checkout next time. Only the last 4 digits will be stored.
                        </p>
                      </label>
                    </div>
                  </div>
                )}

                {/* PayPal Details */}
                {paymentMethod === 'paypal' && (
                  <div className="space-y-4 pt-4">
                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        PayPal Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="your-email@paypal.com"
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-4">
                      <p 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        You will be redirected to PayPal to complete your payment securely.
                      </p>
                    </div>
                  </div>
                )}

                {/* Apple Pay Details */}
                {paymentMethod === 'apple' && (
                  <div className="space-y-4 pt-4">
                    <div className="bg-secondary/30 rounded-lg p-6 text-center">
                      <Smartphone className="w-12 h-12 text-primary mx-auto mb-3" />
                      <p 
                        className="text-lg text-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Apple Pay
                      </p>
                      <p 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Use Face ID, Touch ID, or your device passcode to complete the payment securely with Apple Pay.
                      </p>
                    </div>
                  </div>
                )}

                {/* Google Pay Details */}
                {paymentMethod === 'google' && (
                  <div className="space-y-4 pt-4">
                    <div className="bg-secondary/30 rounded-lg p-6 text-center">
                      <Smartphone className="w-12 h-12 text-primary mx-auto mb-3" />
                      <p 
                        className="text-lg text-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Google Pay
                      </p>
                      <p 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Complete your payment using Google Pay. You'll be prompted to authenticate on your device.
                      </p>
                    </div>
                  </div>
                )}

                {/* Cryptocurrency Details */}
                {paymentMethod === 'crypto' && (
                  <div className="space-y-4 pt-4">
                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Select Cryptocurrency
                      </label>
                      <select
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        <option value="btc">Bitcoin (BTC)</option>
                        <option value="eth">Ethereum (ETH)</option>
                        <option value="usdt">Tether (USDT)</option>
                        <option value="bnb">Binance Coin (BNB)</option>
                      </select>
                    </div>
                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Your Wallet Address
                      </label>
                      <input
                        type="text"
                        placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-4">
                      <p 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        Payment instructions will be sent to your email after placing the order.
                      </p>
                    </div>
                  </div>
                )}

                {/* Cash on Delivery Details */}
                {paymentMethod === 'cod' && (
                  <div className="space-y-4 pt-4">
                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Contact Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                    <div>
                      <label 
                        className="block text-sm text-muted-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Delivery Instructions (Optional)
                      </label>
                      <textarea
                        placeholder="Any special delivery instructions..."
                        rows={3}
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>
                    <div className="bg-secondary/30 rounded-lg p-4">
                      <p 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        💵 Please keep exact change ready. Payment will be collected upon delivery.
                      </p>
                    </div>
                  </div>
                )}

                {/* Security Notice */}
                <div className="flex items-center space-x-2 p-4 bg-green-500/10 rounded-lg text-green-600">
                  <Lock className="w-5 h-5" />
                  <span 
                    className="text-sm"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Your payment information is secure and encrypted
                  </span>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {isProcessing ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Processing...</span>
                    </div>
                  ) : (
                    `Place Order - $${finalTotal.toFixed(2)}`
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
                  Thank you for your purchase. Your order has been received and is being processed.
                  You will receive a confirmation email shortly.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => onNavigate('order-history')}
                    className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    View Orders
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
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="space-y-2 pt-4 border-t border-border">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Subtotal</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      ${total.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Shipping</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Tax</span>
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      ${tax.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg text-foreground pt-2 border-t border-border">
                    <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Total</span>
                    <span 
                      className="text-2xl"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      ${finalTotal.toFixed(2)}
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