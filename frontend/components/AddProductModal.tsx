import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: any) => void;
  existingProduct?: any;
}

export function AddProductModal({ isOpen, onClose, onSave, existingProduct }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Paintings',
    price: '',
    stock: '',
    description: '',
    status: 'active'
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  // Pre-fill form when editing existing product
  useEffect(() => {
    if (existingProduct) {
      setFormData({
        name: existingProduct.name || '',
        category: existingProduct.category || 'Paintings',
        price: existingProduct.price || '',
        stock: existingProduct.stock || '',
        description: existingProduct.description || '',
        status: existingProduct.status || 'active'
      });
      setImagePreview(existingProduct.image || null);
      setSelectedColors(existingProduct.availableColors || []);
      setSelectedSizes(existingProduct.availableSizes || []);
    } else {
      // Reset form for new product
      setFormData({
        name: '',
        category: 'Paintings',
        price: '',
        stock: '',
        description: '',
        status: 'active'
      });
      setImagePreview(null);
      setSelectedColors([]);
      setSelectedSizes([]);
    }
  }, [existingProduct]);

  const categories = ['Paintings', 'Decorations', 'Furniture', 'Accessories', 'Fashion'];
  const availableColors = ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange', 'Brown', 'Gray', 'Beige'];
  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.price || !formData.stock) {
      toast.error('Please fill in all required fields');
      return;
    }

    const productData = {
      ...formData,
      id: existingProduct?.id || Date.now().toString(),
      image: imagePreview,
      sales: existingProduct?.sales || 0,
      availableColors: selectedColors,
      availableSizes: selectedSizes
    };

    onSave(productData);
    toast.success(existingProduct ? 'Product updated successfully!' : 'Product added successfully!');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between z-10">
              <h2
                className="text-2xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                {existingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Image Upload */}
              <div className="space-y-2">
                <label
                  className="block text-sm text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Product Image
                </label>
                <div className="flex items-center space-x-4">
                  {imagePreview ? (
                    <div className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-border">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImagePreview(null)}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                      <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                      <span className="text-xs text-muted-foreground">Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      Upload a high-quality product image. Recommended size: 800x800px
                    </p>
                  </div>
                </div>
              </div>

              {/* Product Name */}
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="block text-sm text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Product Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  required
                />
              </div>

              {/* Category & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="category"
                    className="block text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="price"
                    className="block text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    required
                  />
                </div>
              </div>

              {/* Stock & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="stock"
                    className="block text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    id="stock"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="status"
                    className="block text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label
                  htmlFor="description"
                  className="block text-sm text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter product description..."
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                />
              </div>

              {/* Available Colors */}
              <div className="space-y-2">
                <label
                  className="block text-sm text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Available Colors
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`px-3 py-1 rounded-lg transition-colors ${selectedColors.includes(color) ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground border border-border hover:border-primary'}`}
                      onClick={() => {
                        if (selectedColors.includes(color)) {
                          setSelectedColors(selectedColors.filter(c => c !== color));
                        } else {
                          setSelectedColors([...selectedColors, color]);
                        }
                      }}
                    >
                      {color}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Select the colors available for this product. Customers will only see these options.
                </p>
              </div>

              {/* Available Sizes */}
              <div className="space-y-2">
                <label
                  className="block text-sm text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map(size => (
                    <button
                      key={size}
                      type="button"
                      className={`px-3 py-1 rounded-lg transition-colors ${selectedSizes.includes(size) ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground border border-border hover:border-primary'}`}
                      onClick={() => {
                        if (selectedSizes.includes(size)) {
                          setSelectedSizes(selectedSizes.filter(s => s !== size));
                        } else {
                          setSelectedSizes([...selectedSizes, size]);
                        }
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Select the sizes available for this product. Customers will only see these options.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {existingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}