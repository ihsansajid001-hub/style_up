import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import type { Address } from '../lib/address-api-service';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: Omit<Address, 'address_id' | 'user_id' | 'created_at'>) => Promise<void>;
  editAddress?: Address | null;
}

export function AddressModal({ isOpen, onClose, onSave, editAddress }: AddressModalProps) {
  const [formData, setFormData] = useState({
    address_line: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United States',
    is_default: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editAddress) {
      setFormData({
        address_line: editAddress.address_line,
        city: editAddress.city,
        state: editAddress.state,
        postal_code: editAddress.postal_code,
        country: editAddress.country,
        is_default: editAddress.is_default
      });
    } else {
      setFormData({
        address_line: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'United States',
        is_default: false
      });
    }
  }, [editAddress, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.address_line || !formData.city || !formData.state || !formData.postal_code) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(formData);
      toast.success(editAddress ? 'Address updated successfully' : 'Address added successfully');
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save address');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <h2 
                    className="text-2xl text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {editAddress ? 'Edit Address' : 'Add New Address'}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-lg hover:bg-secondary flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Address Line */}
                <div>
                  <label 
                    className="block text-sm text-foreground mb-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Street Address *
                  </label>
                  <input
                    type="text"
                    name="address_line"
                    value={formData.address_line}
                    onChange={handleChange}
                    placeholder="123 Main Street, Apt 4B"
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    required
                  />
                </div>

                {/* City and State */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="New York"
                      className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      required
                    />
                  </div>

                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      State *
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="NY"
                      className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      required
                    />
                  </div>
                </div>

                {/* Postal Code and Country */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      name="postal_code"
                      value={formData.postal_code}
                      onChange={handleChange}
                      placeholder="10001"
                      className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      required
                    />
                  </div>

                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Country *
                    </label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      required
                    >
                      <option value="United States">United States</option>
                      <option value="Canada">Canada</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Australia">Australia</option>
                      <option value="Germany">Germany</option>
                      <option value="France">France</option>
                      <option value="Italy">Italy</option>
                      <option value="Spain">Spain</option>
                      <option value="Japan">Japan</option>
                      <option value="China">China</option>
                      <option value="India">India</option>
                      <option value="Brazil">Brazil</option>
                      <option value="Mexico">Mexico</option>
                    </select>
                  </div>
                </div>

                {/* Set as Default */}
                <div className="flex items-center space-x-2 pt-2">
                  <input
                    type="checkbox"
                    id="is_default"
                    name="is_default"
                    checked={formData.is_default}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <label 
                    htmlFor="is_default"
                    className="text-sm text-foreground cursor-pointer"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Set as default address
                  </label>
                </div>

                {/* Actions */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 rounded-lg border border-border text-foreground hover:bg-secondary transition-colors"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {isSubmitting ? 'Saving...' : editAddress ? 'Update Address' : 'Add Address'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
