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

interface Category {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

export function AddProductModal({ isOpen, onClose, onSave, existingProduct }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    price: '',
    stock: '',
    description: '',
    status: 'active',
    hasDiscount: false,
    discountPercentage: ''
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Fetch active categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
        const response = await fetch(`${API_BASE_URL}/categories/get-all.php`);
        const data = await response.json();
        
        if (data.success && data.data) {
          setCategories(data.data.filter((cat: Category) => cat.is_active));
          // Set first category as default if available
          if (data.data.length > 0 && !formData.category_id) {
            setFormData(prev => ({ ...prev, category_id: data.data[0].id.toString() }));
          }
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        toast.error('Failed to load categories');
      } finally {
        setLoadingCategories(false);
      }
    };

    if (isOpen) {
      fetchCategories();
    }
  }, [isOpen]);

  // Pre-fill form when editing existing product
  useEffect(() => {
    if (existingProduct) {
      // Handle multiple possible field names from different sources
      const categoryId = existingProduct.category_id || 
                        existingProduct.categoryId || 
                        existingProduct.category?.id || 
                        existingProduct.category?.category_id || 
                        '';
      
      console.log('Editing product:', existingProduct);
      console.log('Category ID found:', categoryId);
      
      setFormData({
        name: existingProduct.name || '',
        category_id: String(categoryId),
        price: String(existingProduct.price || ''),
        stock: String(existingProduct.stock || existingProduct.quantity || ''),
        description: existingProduct.description || '',
        status: existingProduct.status || 'active',
        hasDiscount: existingProduct.hasDiscount || false,
        discountPercentage: String(existingProduct.discountPercentage || '')
      });
      // Handle multiple images or single image
      const existingImages = existingProduct.images || 
                            (existingProduct.image ? [existingProduct.image] : []) ||
                            (existingProduct.main_image ? [existingProduct.main_image] : []);
      setImagePreviews(existingImages);
      setSelectedColors(existingProduct.availableColors || []);
      setSelectedSizes(existingProduct.availableSizes || []);
    } else {
      // Reset form for new product
      setFormData({
        name: '',
        category_id: categories.length > 0 ? String(categories[0].id) : '',
        price: '',
        stock: '',
        description: '',
        status: 'active',
        hasDiscount: false,
        discountPercentage: ''
      });
      setImagePreviews([]);
      setSelectedColors([]);
      setSelectedSizes([]);
    }
  }, [existingProduct, categories]);

  const availableColors = ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange', 'Brown', 'Gray', 'Beige'];
  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      
      // Check if adding these files would exceed 6 images
      if (imagePreviews.length + fileArray.length > 6) {
        toast.error('Maximum 6 images allowed');
        return;
      }

      // Read all selected files
      fileArray.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // More lenient validation for editing
    if (!formData.name?.trim()) {
      toast.error('Product name is required');
      return;
    }
    
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error('Valid price is required');
      return;
    }
    
    if (!formData.stock || parseInt(formData.stock) < 0) {
      toast.error('Valid stock quantity is required');
      return;
    }
    
    // Check if category_id exists and is not empty string
    if (!formData.category_id || formData.category_id === '' || formData.category_id === '0') {
      toast.error('Category is required');
      console.log('Category validation failed:', formData.category_id);
      return;
    }

    // Validate discount percentage if discount is enabled
    if (formData.hasDiscount) {
      const discount = parseFloat(formData.discountPercentage);
      if (isNaN(discount) || discount <= 0 || discount > 100) {
        toast.error('Please enter a valid discount percentage (1-100)');
        return;
      }
    }

    const productData = {
      ...formData,
      id: existingProduct?.id || Date.now().toString(),
      image: imagePreviews[0] || null, // Main image
      images: imagePreviews, // All images
      quantity: parseInt(formData.stock),
      sales: existingProduct?.sales || 0,
      availableColors: selectedColors,
      availableSizes: selectedSizes,
      discountPercentage: formData.hasDiscount ? parseFloat(formData.discountPercentage) : null
    };

    console.log('Saving product data:', productData);
    onSave(productData);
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
              {/* Image Upload - Multiple Images */}
              <div className="space-y-3">
                <label
                  className="block text-sm text-foreground"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Product Images (Up to 6)
                </label>
                
                {/* Image Grid */}
                <div className="grid grid-cols-3 gap-3">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative w-full aspect-square rounded-lg overflow-hidden border-2 border-border group">
                      <img 
                        src={preview} 
                        alt={`Preview ${index + 1}`} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      {index === 0 && (
                        <div className="absolute top-1 left-1 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded">
                          Main
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  
                  {/* Upload Button */}
                  {imagePreviews.length < 6 && (
                    <label className="w-full aspect-square flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                      <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                      <span className="text-xs text-muted-foreground text-center px-2">
                        {imagePreviews.length === 0 ? 'Upload Images' : 'Add More'}
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">
                        ({imagePreviews.length}/6)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                
                <p className="text-xs text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Upload up to 6 high-quality product images. First image will be the main image. Recommended size: 800x800px
                </p>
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
                    htmlFor="category_id"
                    className="block text-sm text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    Category *
                  </label>
                  <select
                    id="category_id"
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                    required
                    disabled={loadingCategories}
                  >
                    {loadingCategories ? (
                      <option>Loading categories...</option>
                    ) : categories.length === 0 ? (
                      <option>No active categories available</option>
                    ) : (
                      categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))
                    )}
                  </select>
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                    Only active categories added by admin are shown
                  </p>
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

              {/* Discount Section */}
              <div className="space-y-3 p-4 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="hasDiscount"
                    name="hasDiscount"
                    checked={formData.hasDiscount}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      hasDiscount: e.target.checked,
                      discountPercentage: e.target.checked ? prev.discountPercentage : ''
                    }))}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                  />
                  <label
                    htmlFor="hasDiscount"
                    className="text-sm text-foreground cursor-pointer"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    This product has a discount
                  </label>
                </div>

                {formData.hasDiscount && (
                  <div className="space-y-2 pl-7">
                    <label
                      htmlFor="discountPercentage"
                      className="block text-sm text-foreground"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      Discount Percentage (%) *
                    </label>
                    <input
                      type="number"
                      id="discountPercentage"
                      name="discountPercentage"
                      value={formData.discountPercentage}
                      onChange={handleChange}
                      placeholder="e.g., 20"
                      step="0.01"
                      min="0"
                      max="100"
                      className="w-full px-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      required={formData.hasDiscount}
                    />
                    {formData.price && formData.discountPercentage && (
                      <p className="text-xs text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                        Final price: ${(parseFloat(formData.price) * (1 - parseFloat(formData.discountPercentage) / 100)).toFixed(2)}
                      </p>
                    )}
                  </div>
                )}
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