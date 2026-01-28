'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { fashionProducts, decorationProducts, Product } from '../lib/mock-data';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string, productId?: number) => void;
}

// Fuzzy search function that handles typos and partial matches
function fuzzySearch(query: string, text: string): number {
  query = query.toLowerCase().trim();
  text = text.toLowerCase();
  
  if (!query) return 0;
  if (text.includes(query)) return 100; // Perfect substring match
  
  // Remove common typos and normalize
  const normalizeText = (str: string) => {
    return str
      .replace(/[aeiou]+/g, (match) => match[0]) // Normalize repeated vowels
      .replace(/(.)\1+/g, '$1$1'); // Normalize repeated consonants to max 2
  };
  
  const normalizedQuery = normalizeText(query);
  const normalizedText = normalizeText(text);
  
  if (normalizedText.includes(normalizedQuery)) return 85;
  
  // Character-by-character matching (allows for missing/extra chars)
  let queryIndex = 0;
  let textIndex = 0;
  let matches = 0;
  
  while (queryIndex < query.length && textIndex < text.length) {
    if (query[queryIndex] === text[textIndex]) {
      matches++;
      queryIndex++;
    }
    textIndex++;
  }
  
  const matchRatio = matches / query.length;
  
  // Bonus for starting with query
  if (text.startsWith(query.slice(0, 2))) {
    return matchRatio * 90;
  }
  
  return matchRatio * 80;
}

// Search products with fuzzy matching
function searchProducts(query: string, products: Product[]): Product[] {
  if (!query.trim()) return [];
  
  const results = products
    .map((product) => {
      const nameScore = fuzzySearch(query, product.name);
      const descScore = fuzzySearch(query, product.description);
      const categoryScore = fuzzySearch(query, product.category);
      
      // Also search for common keywords
      const keywords = [
        product.name,
        product.category,
        product.description,
        product.price.toString(),
      ].join(' ').toLowerCase();
      
      const maxScore = Math.max(nameScore, descScore * 0.7, categoryScore * 0.8);
      
      return {
        product,
        score: maxScore,
      };
    })
    .filter((item) => item.score > 30) // Threshold for showing results
    .sort((a, b) => b.score - a.score);
  
  return results.map((item) => item.product);
}

export function SearchOverlay({ isOpen, onClose, onNavigate }: SearchOverlayProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Combine all products
  const allProducts = [...fashionProducts, ...decorationProducts];
  
  // Real-time search as user types
  useEffect(() => {
    if (searchQuery.trim()) {
      const results = searchProducts(searchQuery, allProducts);
      setSearchResults(results.slice(0, 8)); // Show top 8 results
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);
  
  // Auto-focus input when overlay opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery('');
      setSearchResults([]);
    }
  }, [isOpen]);
  
  const handleProductClick = (productId: number) => {
    onNavigate('product', productId);
    onClose();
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
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          
          {/* Search Container */}
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-20 px-4"
          >
            <div className="w-full max-w-2xl">
              {/* Search Input Box */}
              <div className="bg-background rounded-full shadow-2xl border border-border overflow-hidden">
                <div className="flex items-center px-6 py-4">
                  <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="flex-1 bg-transparent border-none outline-none px-4 text-foreground placeholder:text-muted-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  />
                  <button
                    onClick={onClose}
                    className="p-1 hover:bg-secondary rounded-full transition-colors flex-shrink-0"
                    aria-label="Close search"
                  >
                    <X className="w-5 h-5 text-muted-foreground" />
                  </button>
                </div>
              </div>
              
              {/* Search Results */}
              <AnimatePresence>
                {searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 10 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="bg-background rounded-2xl shadow-2xl border border-border mt-4 overflow-hidden max-h-[60vh] overflow-y-auto"
                  >
                    <div className="p-2">
                      <p className="text-xs text-muted-foreground px-4 py-2">
                        Found {searchResults.length} result{searchResults.length !== 1 ? 's' : ''}
                      </p>
                      {searchResults.map((product, index) => (
                        <motion.button
                          key={product.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleProductClick(product.id)}
                          className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-secondary/50 transition-all duration-200 group"
                        >
                          {/* Product Image */}
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-secondary/30">
                            <ImageWithFallback
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          </div>
                          
                          {/* Product Info */}
                          <div className="flex-1 text-left">
                            <p className="text-foreground group-hover:text-primary transition-colors">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {product.category}
                            </p>
                          </div>
                          
                          {/* Price */}
                          <div className="text-right flex-shrink-0">
                            <p className="text-foreground">
                              ${product.price.toFixed(2)}
                            </p>
                            <div className="flex items-center justify-end text-xs text-muted-foreground mt-1">
                              <span>⭐</span>
                              <span className="ml-1">{product.rating}</span>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* No Results Message */}
              {searchQuery.trim() && searchResults.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-background rounded-2xl shadow-2xl border border-border mt-4 p-8 text-center"
                >
                  <p className="text-muted-foreground">No products found for "{searchQuery}"</p>
                  <p className="text-xs text-muted-foreground mt-2">Try different keywords or check spelling</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
