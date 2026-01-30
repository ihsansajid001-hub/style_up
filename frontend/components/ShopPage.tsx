import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Filter, ArrowLeft } from 'lucide-react';
import { fashionProducts, decorationProducts, categories, Product } from '../lib/mock-data';
import { ProductCard } from './ProductCard';
import { ExhibitionHero } from './ExhibitionHero';
import { PaintingsShop } from './PaintingsShop';

interface ShopPageProps {
  initialCategory?: string;
  onProductSelect?: (product: Product) => void;
  onNavigate?: (page: string) => void;
}

export function ShopPage({ initialCategory, onProductSelect, onNavigate }: ShopPageProps = {}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all'); // 'all', 'fashion', 'decorations', 'furniture', 'accessories', 'paintings'
  const [priceRange, setPriceRange] = useState('all');
  const [hasInitialCategory, setHasInitialCategory] = useState(false);
  const [dbCategories, setDbCategories] = useState<Array<{ id: number; name: string; slug: string }>>([]);

  // Load categories from database
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
      const response = await fetch(`${apiUrl}/categories/get-all.php`);
      const data = await response.json();
      
      if (data.success && data.data && data.data.length > 0) {
        setDbCategories(data.data);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  // Set initial category filter when component loads
  useEffect(() => {
    if (initialCategory) {
      setSelectedType(initialCategory);
      setSelectedCategory('all'); // Reset category when type changes
      setHasInitialCategory(true);
    }
  }, [initialCategory]);

  // Combine all products
  const allProducts = [
    ...fashionProducts.map(p => ({ ...p, type: 'fashion' })),
    ...decorationProducts.map(p => ({ ...p, type: 'decorations' }))
  ];

  // Build available categories list - combine mock categories with database categories
  const availableCategories = ['all'];
  
  if (selectedType === 'all') {
    // Show all categories from both mock data and database
    availableCategories.push(...categories.fashion.slice(1), ...categories.decorations.slice(1));
    if (dbCategories.length > 0) {
      dbCategories.forEach(cat => {
        if (!availableCategories.includes(cat.name.toLowerCase())) {
          availableCategories.push(cat.name);
        }
      });
    }
  } else if (selectedType === 'fashion') {
    availableCategories.push(...categories.fashion.slice(1));
  } else if (selectedType === 'decorations') {
    availableCategories.push(...categories.decorations.slice(1));
  } else {
    // For database categories, show all
    if (dbCategories.length > 0) {
      availableCategories.push(...dbCategories.map(cat => cat.name));
    }
  }

  // Filter products
  const filteredProducts = allProducts.filter((product) => {
    const typeMatch = selectedType === 'all' || product.type === selectedType;
    const categoryMatch = selectedCategory === 'all' || product.category === selectedCategory;
    
    let priceMatch = true;
    if (priceRange === 'under100') {
      priceMatch = product.price < 100;
    } else if (priceRange === '100-200') {
      priceMatch = product.price >= 100 && product.price <= 200;
    } else if (priceRange === 'over200') {
      priceMatch = product.price > 200;
    }

    return typeMatch && categoryMatch && priceMatch;
  });

  // If paintings is selected, show the paintings shop
  if (selectedType === 'paintings') {
    return <PaintingsShop onProductSelect={onProductSelect} />;
  }

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button - Show when category is filtered */}
        {(selectedCategory !== 'all' || selectedType !== 'all' || hasInitialCategory) && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-6"
          >
            <button
              onClick={() => {
                if (hasInitialCategory && onNavigate) {
                  // If came from home page category, go back to home
                  onNavigate('home');
                } else {
                  // Otherwise just clear filters
                  setSelectedCategory('all');
                  setSelectedType('all');
                  setPriceRange('all');
                }
              }}
              className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                {hasInitialCategory ? 'Back to Home' : 'Clear Filters'}
              </span>
            </button>
          </motion.div>
        )}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 space-y-4"
        >
          <h1 
            className="text-5xl md:text-6xl text-foreground"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Shop Collection
          </h1>
          <p 
            className="text-xl text-muted-foreground max-w-2xl text-muted-foreground max-w-2xl mx-auto"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Discover our complete collection of fashion and home décor
          </p>
        </motion.div>

        {/* Filters Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-12"
        >
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center space-x-2 mb-6">
              <Filter className="w-5 h-5 text-primary" />
              <h3 
                className="text-lg text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Filters
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Category Filter */}
              <div className="space-y-3">
                <label 
                  className="text-sm text-muted-foreground uppercase tracking-wide"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableCategories.map((category) => (
                    <motion.button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-4 py-2 rounded-full capitalize transition-colors ${
                        selectedCategory === category
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-foreground hover:bg-accent'
                      }`}
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {category}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Product Type Filter */}
              <div className="space-y-3">
                <label 
                  className="text-sm text-muted-foreground uppercase tracking-wide"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Product Type
                </label>
                <div className="flex flex-wrap gap-2">
                  <motion.button
                    onClick={() => {
                      setSelectedType('all');
                      setSelectedCategory('all');
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-full capitalize transition-colors ${
                      selectedType === 'all'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-foreground hover:bg-accent'
                    }`}
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    All Products
                  </motion.button>
                  
                  {/* Mock categories */}
                  {[
                    { value: 'decorations', label: 'Decorations' },
                    { value: 'furniture', label: 'Furniture' },
                    { value: 'fashion', label: 'Fashion' },
                    { value: 'accessories', label: 'Accessories' },
                    { value: 'paintings', label: 'Paintings' },
                  ].map((type) => (
                    <motion.button
                      key={type.value}
                      onClick={() => {
                        setSelectedType(type.value);
                        setSelectedCategory('all');
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-4 py-2 rounded-full capitalize transition-colors ${
                        selectedType === type.value
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-foreground hover:bg-accent'
                      }`}
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {type.label}
                    </motion.button>
                  ))}
                  
                  {/* Database categories */}
                  {dbCategories.map((cat) => (
                    <motion.button
                      key={cat.slug}
                      onClick={() => {
                        setSelectedType(cat.slug);
                        setSelectedCategory('all');
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-4 py-2 rounded-full capitalize transition-colors ${
                        selectedType === cat.slug
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-foreground hover:bg-accent'
                      }`}
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {cat.name}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-3">
                <label 
                  className="text-sm text-muted-foreground uppercase tracking-wide"
                  style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                >
                  Price Range
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'all', label: 'All Prices' },
                    { value: 'under100', label: 'Under $100' },
                    { value: '100-200', label: '$100 - $200' },
                    { value: 'over200', label: 'Over $200' },
                  ].map((range) => (
                    <motion.button
                      key={range.value}
                      onClick={() => setPriceRange(range.value)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-4 py-2 rounded-full transition-colors ${
                        priceRange === range.value
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-foreground hover:bg-accent'
                      }`}
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {range.label}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-6"
        >
          <p 
            className="text-muted-foreground"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </p>
        </motion.div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                index={index}
                onProductClick={onProductSelect}
                onNavigate={onNavigate}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <p 
                className="text-xl text-muted-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                No products match your filters. Try adjusting your selection.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}