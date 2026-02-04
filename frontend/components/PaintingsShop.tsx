import { useState } from 'react';
import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';
import { Product } from '../lib/mock-data';
import { useProducts } from '../lib/products-context';
import { ProductCard } from './ProductCard';

interface PaintingsShopProps {
  onProductSelect?: (product: Product) => void;
}

export function PaintingsShop({ onProductSelect }: PaintingsShopProps) {
  const { products: allProducts, loading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');

  const categories = ['all', 'abstract', 'landscape', 'portrait', 'modern'];

  // Filter paintings from real database products
  const paintingProducts = allProducts.filter(p => 
    p.category === 'paintings' || 
    p.category === 'abstract' || 
    p.category === 'landscape' || 
    p.category === 'portrait' || 
    p.category === 'modern'
  );

  const filteredProducts = paintingProducts.filter((product) => {
    const categoryMatch = selectedCategory === 'all' || product.category === selectedCategory;
    
    let priceMatch = true;
    if (priceRange === 'under300') {
      priceMatch = product.price < 300;
    } else if (priceRange === '300-500') {
      priceMatch = product.price >= 300 && product.price <= 500;
    } else if (priceRange === 'over500') {
      priceMatch = product.price > 500;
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
          <h1 
            className="text-5xl md:text-6xl text-foreground"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Paintings Collection
          </h1>
          <p 
            className="text-xl text-muted-foreground max-w-2xl mx-auto"
            style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
          >
            Discover beautiful artwork to enhance your space
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8 p-6 bg-secondary/20 rounded-lg"
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-muted-foreground" />
            <h3 className="text-lg" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              Filter Paintings
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Filter */}
            <div>
              <label className="block text-sm mb-2 text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div>
              <label className="block text-sm mb-2 text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                Price Range
              </label>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                <option value="all">All Prices</option>
                <option value="under300">Under $300</option>
                <option value="300-500">$300 - $500</option>
                <option value="over500">Over $500</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Results Count */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-6"
        >
          <p className="text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'painting' : 'paintings'}
          </p>
        </motion.div>

        {/* Products Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product, index) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                index={index}
                onProductClick={onProductSelect}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-xl text-muted-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                No paintings found matching your filters
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}