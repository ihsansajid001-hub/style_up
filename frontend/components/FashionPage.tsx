import { useState } from 'react';
import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';
import { Product } from '../lib/mock-data';
import { useProducts } from '../lib/products-context';
import { ProductCard } from './ProductCard';

interface FashionPageProps {
  onProductSelect?: (product: Product) => void;
  onNavigate?: (page: string) => void;
}

export function FashionPage({ onProductSelect, onNavigate }: FashionPageProps) {
  const { products: allProducts } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const categories = ['all', ...new Set(allProducts.map(product => product.category))];

  // Filter products
  const filteredProducts = allProducts.filter((product) => {
    const categoryMatch = selectedCategory === 'all' || product.category.toLowerCase() === selectedCategory.toLowerCase();
    
    let priceMatch = true;
    if (priceRange === 'under100') {
      priceMatch = product.price < 100;
    } else if (priceRange === '100-200') {
      priceMatch = product.price >= 100 && product.price <= 200;
    } else if (priceRange === 'over200') {
      priceMatch = product.price > 200;
    }

    return categoryMatch && priceMatch;
  });

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 space-y-4"
        >
          <h1 className="text-5xl md:text-6xl text-foreground">
            Fashion Collection
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover timeless pieces that define your unique style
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
              <h3 className="text-lg text-foreground">Filters</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category Filter */}
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground uppercase tracking-wide">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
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
                    >
                      {category}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground uppercase tracking-wide">
                  Price Range
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'all', label: 'All Prices' },
                    { value: 'under100', label: 'Under €100' },
                    { value: '100-200', label: '€100 - €200' },
                    { value: 'over200', label: 'Over €200' },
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
          <p className="text-muted-foreground">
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
                onProductSelect={onProductSelect}
                onNavigate={onNavigate}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <p className="text-xl text-muted-foreground">
                No products match your filters. Try adjusting your selection.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}