import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../lib/mock-data';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  products: Product[];
  onProductClick?: (product: Product) => void;
}

export function ProductCarousel({ products, onProductClick }: ProductCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300; // Scroll by approximately one product card width
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll = direction === 'left' 
        ? currentScroll - scrollAmount 
        : currentScroll + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative">
      {/* Scrollable Container */}
      <div ref={scrollContainerRef} className="overflow-x-auto pb-4 scrollbar-hide">
        <div className="flex gap-6 min-w-max">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="w-[280px] flex-shrink-0"
            >
              <ProductCard product={product} index={index} onProductClick={onProductClick} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mobile Navigation Buttons - Visible on small screens */}
      <div className="flex items-center justify-center gap-4 mt-4 md:hidden">
        <button
          onClick={() => scroll('left')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-foreground text-background hover:bg-foreground/90 transition-colors shadow-lg"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => scroll('right')}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-foreground text-background hover:bg-foreground/90 transition-colors shadow-lg"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
