import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Trash2, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  getAllPaymentMethods,
  savePaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod,
  getPaymentTypeLabel,
  formatCardNumber
} from '../lib/payment-api-service';

interface PaymentMethod {
  payment_method_id: number;
  payment_type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'CASH_ON_DELIVERY';
  card_holder_name: string;
  card_last_four?: string;
  expiry_date?: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export function SavedPaymentMethodsPage() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPaymentMethod, setNewPaymentMethod] = useState({
    payment_type: 'CREDIT_CARD' as const,
    card_holder_name: '',
    card_number: '',
    expiry_date: '',
    cvv: '',
    is_default: false
  });

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      setLoading(true);
      const methods = await getAllPaymentMethods();
      setPaymentMethods(methods);
    } catch (error: any) {
      console.error('Failed to load payment methods:', error);
      toast.error(error.message || 'Failed to load payment methods');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPaymentMethod = async () => {
    try {
      if (!newPaymentMethod.card_holder_name.trim()) {
        toast.error('Please enter cardholder name');
        return;
      }

      if (newPaymentMethod.payment_type !== 'CASH_ON_DELIVERY' && newPaymentMethod.payment_type !== 'PAYPAL') {
        if (!newPaymentMethod.card_number || newPaymentMethod.card_number.length < 13) {
          toast.error('Please enter a valid card number');
          return;
        }
        if (!newPaymentMethod.expiry_date) {
          toast.error('Please enter expiry date');
          return;
        }
      }

      const lastFour = newPaymentMethod.card_number.slice(-4);

      await savePaymentMethod({
        payment_type: newPaymentMethod.payment_type,
        card_holder_name: newPaymentMethod.card_holder_name,
        card_last_four: lastFour,
        expiry_date: newPaymentMethod.expiry_date,
        is_default: newPaymentMethod.is_default
      });

      toast.success('Payment method added successfully');
      setShowAddModal(false);
      setNewPaymentMethod({
        payment_type: 'CREDIT_CARD',
        card_holder_name: '',
        card_number: '',
        expiry_date: '',
        cvv: '',
        is_default: false
      });
      loadPaymentMethods();
    } catch (error: any) {
      console.error('Failed to add payment method:', error);
      toast.error(error.message || 'Failed to add payment method');
    }
  };

  const handleDeletePaymentMethod = async (id: number) => {
    if (!confirm('Are you sure you want to delete this payment method?')) {
      return;
    }

    try {
      await deletePaymentMethod(id);
      toast.success('Payment method deleted successfully');
      loadPaymentMethods();
    } catch (error: any) {
      console.error('Failed to delete payment method:', error);
      toast.error(error.message || 'Failed to delete payment method');
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await setDefaultPaymentMethod(id);
      toast.success('Default payment method updated');
      loadPaymentMethods();
    } catch (error: any) {
      console.error('Failed to set default payment method:', error);
      toast.error(error.message || 'Failed to set default payment method');
    }
  };

  const getCardIcon = (type: string) => {
    return <CreditCard className="w-6 h-6" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 
            className="text-3xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Saved Payment Methods
          </h2>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Manage your saved payment methods
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          <Plus className="w-5 h-5" />
          <span>Add Payment Method</span>
        </button>
      </div>

      {/* Payment Methods Grid */}
      {paymentMethods.length === 0 ? (
        <div className="bg-card rounded-2xl p-12 border border-border text-center">
          <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 
            className="text-xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            No Payment Methods
          </h3>
          <p 
            className="text-muted-foreground mb-6"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            You haven't added any payment methods yet
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Add Your First Payment Method
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paymentMethods.map((method) => (
            <motion.div
              key={method.payment_method_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl p-6 border border-border relative group hover:shadow-lg transition-shadow"
            >
              {method.is_default && (
                <div className="absolute top-4 right-4">
                  <div className="flex items-center space-x-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Default</span>
                  </div>
                </div>
              )}

              <div className="flex items-start space-x-4 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                  {getCardIcon(method.payment_type)}
                </div>
                <div className="flex-1">
                  <h3 
                    className="text-lg font-semibold text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {getPaymentTypeLabel(method.payment_type)}
                  </h3>
                  <p 
                    className="text-sm text-muted-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {method.card_holder_name}
                  </p>
                </div>
              </div>

              {method.card_last_four && (
                <p 
                  className="text-foreground mb-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {formatCardNumber(method.card_last_four)}
                </p>
              )}

              {method.expiry_date && (
                <p 
                  className="text-sm text-muted-foreground mb-4"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Expires: {method.expiry_date}
                </p>
              )}

              <div className="flex items-center space-x-2 pt-4 border-t border-border">
                {!method.is_default && (
                  <button
                    onClick={() => handleSetDefault(method.payment_method_id)}
                    className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => handleDeletePaymentMethod(method.payment_method_id)}
                  className="px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Payment Method Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card rounded-2xl p-6 max-w-md w-full border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 
                  className="text-2xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Add Payment Method
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label 
                    className="block text-sm text-foreground mb-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Payment Type
                  </label>
                  <select
                    value={newPaymentMethod.payment_type}
                    onChange={(e) => setNewPaymentMethod({ ...newPaymentMethod, payment_type: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="DEBIT_CARD">Debit Card</option>
                    <option value="PAYPAL">PayPal</option>
                    <option value="CASH_ON_DELIVERY">Cash on Delivery</option>
                  </select>
                </div>

                <div>
                  <label 
                    className="block text-sm text-foreground mb-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={newPaymentMethod.card_holder_name}
                    onChange={(e) => setNewPaymentMethod({ ...newPaymentMethod, card_holder_name: e.target.value })}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                {newPaymentMethod.payment_type !== 'CASH_ON_DELIVERY' && newPaymentMethod.payment_type !== 'PAYPAL' && (
                  <>
                    <div>
                      <label 
                        className="block text-sm text-foreground mb-2"
                        style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                      >
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={newPaymentMethod.card_number}
                        onChange={(e) => setNewPaymentMethod({ ...newPaymentMethod, card_number: e.target.value.replace(/\s/g, '') })}
                        placeholder="1234 5678 9012 3456"
                        maxLength={16}
                        className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label 
                          className="block text-sm text-foreground mb-2"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          value={newPaymentMethod.expiry_date}
                          onChange={(e) => setNewPaymentMethod({ ...newPaymentMethod, expiry_date: e.target.value })}
                          placeholder="MM/YY"
                          maxLength={5}
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      </div>

                      <div>
                        <label 
                          className="block text-sm text-foreground mb-2"
                          style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                        >
                          CVV
                        </label>
                        <input
                          type="text"
                          value={newPaymentMethod.cvv}
                          onChange={(e) => setNewPaymentMethod({ ...newPaymentMethod, cvv: e.target.value })}
                          placeholder="123"
                          maxLength={4}
                          className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_default"
                    checked={newPaymentMethod.is_default}
                    onChange={(e) => setNewPaymentMethod({ ...newPaymentMethod, is_default: e.target.checked })}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                  />
                  <label 
                    htmlFor="is_default"
                    className="text-sm text-foreground cursor-pointer"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Set as default payment method
                  </label>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={handleAddPaymentMethod}
                    className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Add Payment Method
                  </button>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
