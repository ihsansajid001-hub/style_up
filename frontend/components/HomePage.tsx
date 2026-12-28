import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, TrendingUp, Truck, Info, CreditCard, ShoppingCart } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Product } from '../lib/mock-data';
import { useProducts } from '../lib/products-context';
import { ProductCard } from './ProductCard';
import { ProductCarousel } from './ProductCarousel';
import { ProductDetailModal } from './ProductDetailModal';
import { useRef, useState, useEffect } from 'react';

interface HomePageProps {
  onNavigate: (page: string) => void;
  onProductSelect?: (product: Product) => void;
}

export function HomePage({ onNavigate, onProductSelect }: HomePageProps) {
  const { products: allProducts } = useProducts();
  const trendingProducts = allProducts.slice(0, 8);
  const heroRef = useRef<HTMLDivElement>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Fetch categories with real product counts
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/styleup-api/api';
        const response = await fetch(`${apiUrl}/categories/get-all.php`);
        const data = await response.json();
        
        if (data.success && data.data) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoadingCategories(false);
      }
    };
    
    fetchCategories();
  }, []);

  // Scroll animations for text splitting
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  // Split text animations
  const leftTextX = useTransform(scrollYProgress, [0, 0.5], [0, -200]);
  const rightTextX = useTransform(scrollYProgress, [0, 0.5], [0, 200]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-[70vh] md:min-h-screen flex items-center justify-center overflow-hidden bg-background py-12 sm:py-16 md:py-20">
        {/* Hero Content Container */}
        <div className="relative z-10 w-full flex items-center justify-center px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="relative w-full max-w-7xl mx-auto">
            {/* Main Heading with Scroll Animation */}
            <div className="relative flex flex-col items-center justify-center">
              {/* First Line: "YOUR" and "STYLE" */}
              <div className="flex items-center justify-center gap-1 xs:gap-2 sm:gap-3 md:gap-4 mb-0 sm:mb-1 md:mb-2">
                <motion.h1
                  style={{ x: leftTextX, fontFamily: 'Impact, "Arial Black", sans-serif', fontWeight: 900 }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="text-3xl xs:text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl text-foreground tracking-tight"
                >
                  YOUR
                </motion.h1>
                
                {/* Center Image - Woman */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="relative w-28 h-40 xs:w-32 xs:h-44 sm:w-40 sm:h-56 md:w-48 md:h-64 lg:w-64 lg:h-80 xl:w-80 xl:h-96 rounded-t-full flex-shrink-0"
                  style={{ zIndex: 1 }}
                >
                  <div className="w-full h-full overflow-hidden rounded-t-full">
                    <ImageWithFallback
                      src="https://images.unsplash.com/photo-1655026950620-b39ab24e9b4b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwbW9kZWwlMjB3b21hbnxlbnwxfHx8fDE3NjM0Mzk5MjZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                      alt="Fashion Model"
                      className="w-full h-full object-cover"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                  
                  {/* Yellow Badge */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                    className="absolute -right-2 xs:-right-3 sm:-right-4 md:-right-6 top-4 xs:top-6 sm:top-8 md:top-12 bg-yellow-400 text-black px-1.5 py-2 xs:px-2 xs:py-3 sm:px-2.5 sm:py-4 md:px-3 md:py-6 rounded-md sm:rounded-lg shadow-xl transform rotate-12"
                    style={{ zIndex: 10 }}
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-[7px] xs:text-[8px] sm:text-[10px] md:text-xs uppercase tracking-wider" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>Summer Sale</span>
                    </div>
                  </motion.div>
                </motion.div>
                
                <motion.h1
                  style={{ x: rightTextX, fontFamily: 'Impact, "Arial Black", sans-serif', fontWeight: 900 }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="text-3xl xs:text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl text-foreground tracking-tight"
                >
                  STYLE
                </motion.h1>
              </div>

              {/* Second Line: "STARTS" and "HERE" */}
              <div className="flex items-center justify-center gap-1 xs:gap-2 sm:gap-3 md:gap-4">
                <motion.h1
                  style={{ x: leftTextX, fontFamily: 'Impact, "Arial Black", sans-serif', fontWeight: 900 }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="text-3xl xs:text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl text-foreground tracking-tight"
                >
                  STARTS
                </motion.h1>
                
                <motion.h1
                  style={{ x: rightTextX, fontFamily: 'Impact, "Arial Black", sans-serif', fontWeight: 900 }}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="text-3xl xs:text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl text-foreground tracking-tight"
                >
                  HERE
                </motion.h1>
              </div>

              {/* Subtitle */}
              <motion.div
                style={{ opacity: opacityTransform }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-3 xs:mt-4 sm:mt-6 md:mt-8 text-center px-4"
              >
                <p className="text-xs xs:text-sm sm:text-base md:text-lg text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Discover our new summer collection.
                </p>
                <p className="text-xs xs:text-sm sm:text-base md:text-lg text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Shop now and refresh wardrobe.
                </p>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Decorative Badge - Right Bottom */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="hidden md:flex absolute bottom-12 right-8 lg:bottom-20 lg:right-20 w-24 h-24 lg:w-32 lg:h-32 rounded-full bg-primary text-white items-center justify-center shadow-2xl"
        >
          <div className="text-center">
            <p className="text-[10px] lg:text-xs uppercase tracking-wider">Sale</p>
            <p className="text-2xl lg:text-3xl">30%</p>
            <p className="text-[10px] lg:text-xs uppercase tracking-wider">Off</p>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-8 sm:py-12 md:py-16 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 md:gap-12">
            {[
              {
                icon: Truck,
                title: 'Free Shipping',
                description: 'Enjoy free shipping on everything.',
              },
              {
                icon: Info,
                title: 'Customer Support',
                description: 'Always here to assist you.',
              },
              {
                icon: CreditCard,
                title: 'Secure Payment',
                description: 'Fast, safe, and secure payments.',
              },
              {
                icon: ShoppingCart,
                title: 'Seamless Shopping',
                description: 'Smooth, easy, and convenient.',
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  className="flex flex-col items-center text-center space-y-4"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className="w-14 h-14 rounded-full bg-foreground text-background flex items-center justify-center"
                  >
                    <Icon className="w-7 h-7" />
                  </motion.div>
                  <h3 
                    className="text-xl text-foreground"
                    style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                  >
                    {feature.title}
                  </h3>
                  <p 
                    className="text-muted-foreground text-base max-w-xs"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-secondary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16 space-y-6"
          >
            <h2 
              className="text-5xl md:text-6xl lg:text-7xl text-foreground tracking-tight"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Shop by Category
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              Explore our carefully curated categories to find exactly what you're looking for
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {loadingCategories ? (
              // Loading skeleton
              Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-[400px] rounded-xl bg-muted animate-pulse" />
              ))
            ) : categories.length > 0 ? (
              // Real categories from database
              categories.slice(0, 5).map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.6 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  onClick={() => onNavigate(`shop-${category.slug}`)}
                  className="group relative h-[400px] rounded-xl overflow-hidden cursor-pointer shadow-lg"
                >
                  <ImageWithFallback
                    src={category.image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8'}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      {category.name}
                    </h3>
                    <p className="text-sm opacity-90 mb-4">{category.count_display}</p>
                    <button className="flex items-center gap-2 text-sm font-medium hover:gap-3 transition-all">
                      Explore <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              // Fallback if no categories
              [
                {
                  name: 'Fashion',
                  image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
                  count: 'No Items',
                  route: 'shop-fashion'
                },
                {
                  name: 'Accessories',
                  image: 'https://images.unsplash.com/photo-1725368844213-c167fe556f98?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBhY2Nlc3Nvcmllc3xlbnwxfHx8fDE3NjMzODAxMzB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                  count: 'No Items',
                  route: 'shop-accessories'
                },
                {
                  name: 'Furniture',
                  image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwZnVybml0dXJlfGVufDF8fHx8MTc2MzQ1ODU3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                  count: 'No Items',
                  route: 'shop-furniture'
                },
                {
                  name: 'Decorations',
                  image: 'https://images.unsplash.com/photo-1615873968403-89e068629265?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
                  count: 'No Items',
                  route: 'shop-decorations'
                },
                {
                  name: 'Paintings',
                  image: 'https://images.unsplash.com/photo-1614082636396-f8927eb06739?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhcnQlMjBwYWludGluZyUyMGdhbGxlcnl8ZW58MXx8fHwxNzYzNDgwOTAyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
                  count: 'No Items',
                  route: 'shop-paintings'
                },
              ].map((category, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                whileHover={{ y: -10, scale: 1.02 }}
                onClick={() => onNavigate(category.route)}
                className="group relative h-[400px] rounded-xl overflow-hidden cursor-pointer shadow-lg"
              >
                <ImageWithFallback
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
                
                {/* Category Info */}
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 + 0.3 }}
                  >
                    <h3 
                      className="text-3xl mb-2"
                      style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
                    >
                      {category.name}
                    </h3>
                    <p className="text-white/80 mb-4" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                      {category.count}
                    </p>
                    <div className="inline-flex items-center space-x-2 text-white group-hover:translate-x-2 transition-transform">
                      <span style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Explore</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </motion.div>
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-500" />
              </motion.div>
            ))
            )}
          </div>
        </div>
      </section>

      {/* People's Choice Section */}
      <section className="py-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16 space-y-6"
          >
            <div className="inline-flex items-center space-x-2 bg-primary/10 px-6 py-3 rounded-full">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="text-primary" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                Customer Favorites
              </span>
            </div>
            <h2 
              className="text-5xl md:text-6xl lg:text-7xl text-foreground tracking-tight"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              People's Choice
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              Discover what our customers love most across all categories
            </p>
          </motion.div>

          {/* Fashion Products */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-3xl md:text-4xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Fashion
              </h3>
              <button 
                onClick={() => onNavigate('shop-fashion')}
                className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <ProductCarousel products={allProducts} onProductClick={onProductSelect} />
          </div>

          {/* Decorations Products */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-3xl md:text-4xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Decorations
              </h3>
              <button 
                onClick={() => onNavigate('shop-decorations')}
                className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <ProductCarousel products={allProducts} onProductClick={onProductSelect} />
          </div>

          {/* Accessories Products */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-3xl md:text-4xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Accessories
              </h3>
              <button 
                onClick={() => onNavigate('shop-accessories')}
                className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <ProductCarousel products={allProducts} onProductClick={onProductSelect} />
          </div>

          {/* Furniture Products */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-3xl md:text-4xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Furniture
              </h3>
              <button 
                onClick={() => onNavigate('shop-furniture')}
                className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <ProductCarousel products={allProducts} onProductClick={onProductSelect} />
          </div>

          {/* Paintings Products */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h3 
                className="text-3xl md:text-4xl text-foreground"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                Paintings
              </h3>
              <button 
                onClick={() => onNavigate('shop-paintings')}
                className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-2"
                style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <ProductCarousel products={allProducts} onProductClick={onProductSelect} />
          </div>
        </div>
      </section>

      {/* Trending Products Section */}
      <section className="bg-secondary/20 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12 space-y-4"
          >
            <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-2 rounded-full">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-primary" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Trending Now</span>
            </div>
            <h2 className="text-4xl md:text-5xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              Popular This Season
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              Handpicked favorites that our customers love
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} onProductClick={setSelectedProduct} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </section>

      {/* Our Brands Section */}
      <section className="bg-background py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 
              className="text-4xl md:text-5xl lg:text-6xl text-foreground mb-4"
              style={{ fontFamily: 'Playfair Display, Georgia, serif' }}
            >
              Our Brands
            </h2>
            <p className="text-muted-foreground text-lg" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
              Partnering with the world's most prestigious fashion houses
            </p>
          </motion.div>

          <BrandCarousel />
        </div>
      </section>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

// Brand Carousel Component
function BrandCarousel() {
  const brands = [
    { name: 'GUCCI', logo: 'https://logo.clearbit.com/gucci.com' },
    { name: 'PRADA', logo: 'https://logo.clearbit.com/prada.com' },
    { name: 'CHANEL', logo: 'https://logo.clearbit.com/chanel.com' },
    { name: 'DIOR', logo: 'https://logo.clearbit.com/dior.com' },
    { name: 'VERSACE', logo: 'https://logo.clearbit.com/versace.com' },
    { name: 'HERMÈS', logo: 'https://logo.clearbit.com/hermes.com' },
    { name: 'BURBERRY', logo: 'https://logo.clearbit.com/burberry.com' },
    { name: 'VALENTINO', logo: 'https://logo.clearbit.com/valentino.com' },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % brands.length);
    }, 2500); // Change brand every 2.5 seconds

    return () => clearInterval(interval);
  }, [brands.length]);

  // Show 3 brands at a time on desktop, 1 on mobile
  const visibleBrands = [
    brands[currentIndex],
    brands[(currentIndex + 1) % brands.length],
    brands[(currentIndex + 2) % brands.length],
  ];

  return (
    <div className="relative overflow-hidden py-12">
      {/* Mobile: Single brand */}
      <div className="block md:hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${brands[currentIndex].name}-${currentIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center"
          >
            <div className="text-center space-y-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex items-center justify-center"
              >
                <img 
                  src={brands[currentIndex].logo} 
                  alt={brands[currentIndex].name}
                  className="h-16 w-auto object-contain grayscale hover:grayscale-0 transition-all duration-300"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <span className="hidden text-3xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif', letterSpacing: '0.3em' }}>
                  {brands[currentIndex].name}
                </span>
              </motion.div>
              <div className="h-px w-24 mx-auto bg-gradient-to-r from-transparent via-primary to-transparent" />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Desktop: Three brands */}
      <div className="hidden md:grid md:grid-cols-3 gap-8 md:gap-12">
        {visibleBrands.map((brand, index) => (
          <AnimatePresence key={`${brand.name}-${currentIndex}-${index}`} mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="flex items-center justify-center"
            >
              <div className="text-center space-y-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center justify-center"
                >
                  <img 
                    src={brand.logo} 
                    alt={brand.name}
                    className="h-20 w-auto object-contain grayscale hover:grayscale-0 transition-all duration-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <span className="hidden text-4xl text-foreground" style={{ fontFamily: 'Playfair Display, Georgia, serif', letterSpacing: '0.3em' }}>
                    {brand.name}
                  </span>
                </motion.div>
                <div className="h-px w-24 mx-auto bg-gradient-to-r from-transparent via-primary to-transparent" />
              </div>
            </motion.div>
          </AnimatePresence>
        ))}
      </div>

      {/* Animated dots indicator */}
      <div className="flex justify-center gap-2 mt-8">
        {brands.map((_, index) => (
          <motion.div
            key={index}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'w-8 bg-primary' : 'w-2 bg-muted-foreground/30'
            }`}
            whileHover={{ scale: 1.2 }}
          />
        ))}
      </div>
    </div>
  );
}