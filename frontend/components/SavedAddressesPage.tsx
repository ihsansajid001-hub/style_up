import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Trash2, Star, X, Edit } from 'lucide-react';
import { toast } from 'sonner';
import {
  getAllAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  Address
} from '../lib/address-api-service';

export function SavedAddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [formData, setFormData] = useState({
    address_line: '',
    city: '',
    state: '',
    postal_code: '',
    country: '',
    is_default: false
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const data = await getAllAddresses();
      setAddresses(data);
    } catch (error: any) {
      console.error('Failed to load addresses:', error);
      toast.error(error.message || 'Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingAddress(null);
    setFormData({
      address_line: '',
      city: '',
      state: '',
      postal_code: '',
      country: '',
      is_default: false
    });
    setShowAddModal(true);
  };

  const handleOpenEditModal = (address: Address) => {
    setEditingAddress(address);
    setFormData({
      address_line: address.address_line,
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      country: address.country,
      is_default: address.is_default
    });
    setShowAddModal(true);
  };

  const handleSaveAddress = async () => {
    try {
      if (!formData.address_line.trim()) {
        toast.error('Please enter address line');
        return;
      }
      if (!formData.city.trim()) {
        toast.error('Please enter city');
        return;
      }
      if (!formData.state.trim()) {
        toast.error('Please enter state');
        return;
      }
      if (!formData.postal_code.trim()) {
        toast.error('Please enter postal code');
        return;
      }
      if (!formData.country.trim()) {
        toast.error('Please enter country');
        return;
      }

      if (editingAddress) {
        await updateAddress(editingAddress.address_id!, formData);
        toast.success('Address updated successfully');
      } else {
        await createAddress(formData);
        toast.success('Address added successfully');
      }

      setShowAddModal(false);
      loadAddresses();
    } catch (error: any) {
      console.error('Failed to save address:', error);
      toast.error(error.message || 'Failed to save address');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      await deleteAddress(id);
      toast.success('Address deleted successfully');
      loadAddresses();
    } catch (error: any) {
      console.error('Failed to delete address:', error);
      toast.error(error.message || 'Failed to delete address');
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await setDefaultAddress(id);
      toast.success('Default address updated');
      loadAddresses();
    } catch (error: any) {
      console.error('Failed to set default address:', error);
      toast.error(error.message || 'Failed to set default address');
    }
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
            Saved Addresses
          </h2>
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Manage your delivery addresses
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center space-x-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          style={{ fontFamily: 'Cormorant Garamond, serif' }}
        >
          <Plus className="w-5 h-5" />
          <span>Add Address</span>
        </button>
      </div>

      {/* Addresses Grid */}
      {addresses.length === 0 ? (
        <div className="bg-card rounded-2xl p-12 border border-border text-center">
          <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 
            className="text-xl text-foreground mb-2"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            No Saved Addresses
          </h3>
          <p 
            className="text-muted-foreground mb-6"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            You haven't added any addresses yet
          </p>
          <button
            onClick={handleOpenAddModal}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Add Your First Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {addresses.map((address) => (
            <motion.div
              key={address.address_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl p-6 border border-border relative group hover:shadow-lg transition-shadow"
            >
              {!!address.is_default && (
                <div className="absolute top-4 right-4">
                  <div className="flex items-center space-x-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Default</span>
                  </div>
                </div>
              )}

              <div className="flex items-start space-x-4 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 
                    className="text-lg font-semibold text-foreground mb-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {address.city}, {address.state}
                  </h3>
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
              </div>

              <div className="flex items-center space-x-2 pt-4 border-t border-border">
                <button
                  onClick={() => handleOpenEditModal(address)}
                  className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm flex items-center justify-center space-x-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                {!address.is_default && (
                  <button
                    onClick={() => handleSetDefault(address.address_id!)}
                    className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Set Default
                  </button>
                )}
                <button
                  onClick={() => handleDeleteAddress(address.address_id!)}
                  className="px-4 py-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Address Modal */}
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
              className="bg-card rounded-2xl p-6 max-w-md w-full border border-border max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 
                  className="text-2xl text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  {editingAddress ? 'Edit Address' : 'Add Address'}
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
                    Address Line
                  </label>
                  <input
                    type="text"
                    value={formData.address_line}
                    onChange={(e) => setFormData({ ...formData, address_line: e.target.value })}
                    placeholder="123 Main Street, Apt 4B"
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div>
                  <label 
                    className="block text-sm text-foreground mb-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="New York"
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
                      State
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="NY"
                      className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>

                  <div>
                    <label 
                      className="block text-sm text-foreground mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={formData.postal_code}
                      onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                      placeholder="10001"
                      className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    />
                  </div>
                </div>

                <div>
                  <label 
                    className="block text-sm text-foreground mb-2"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Country
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="United States"
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_default_address"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                  />
                  <label 
                    htmlFor="is_default_address"
                    className="text-sm text-foreground cursor-pointer"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Set as default address
                  </label>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={handleSaveAddress}
                    className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {editingAddress ? 'Update Address' : 'Add Address'}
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
