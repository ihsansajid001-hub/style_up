'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ArrowDown } from 'lucide-react';

export function ExhibitionHero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  // Title split animation - starts together, moves apart on scroll
  const leftTitleX = useTransform(scrollYProgress, [0, 0.6], [0, -350]);
  const rightTitleX = useTransform(scrollYProgress, [0, 0.6], [0, 350]);
  
  // Fade mask effect - increases as titles move apart
  const maskOpacity = useTransform(scrollYProgress, [0, 0.3, 0.6], [0, 0.5, 1]);

  // Top gallery images (smaller)
  const topGallery = [
    'https://images.unsplash.com/photo-1637404230552-5ac6d76cb3a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWlnZSUyMGFic3RyYWN0JTIwYXJ0fGVufDF8fHx8MTc2MzQ3OTgwMnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    'https://images.unsplash.com/photo-1597753861701-ed8903a57ebc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWFsJTIwYWJzdHJhY3QlMjBwYWludGluZ3xlbnwxfHx8fDE3NjM0Nzk4MDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    'https://images.unsplash.com/photo-1751727192112-7afe771f0f99?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlYXJ0aCUyMHRvbmUlMjBhcnR8ZW58MXx8fHwxNzYzNDc5ODA4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  ];

  // Middle gallery images (larger)
  const middleGallery = [
    'https://images.unsplash.com/photo-1628462218468-5516fc9ce6ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGJsdWUlMjBwYWludGluZ3xlbnwxfHx8fDE3NjM0Nzk4MDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    'https://images.unsplash.com/photo-1592660566589-1e36dbb8b759?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRhcmslMjBhcnR8ZW58MXx8fHwxNzYzNDc5ODAwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    'https://images.unsplash.com/photo-1751729355768-b0815bc942b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibHVlJTIwd2F0ZXJjb2xvciUyMGFydHxlbnwxfHx8fDE3NjM0Nzk4MDF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    'https://images.unsplash.com/photo-1680456265112-e4115432ef23?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3YXJtJTIwYWJzdHJhY3QlMjBhcnR8ZW58MXx8fHwxNzYzNDc5ODA4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  ];

  return (
    <div ref={heroRef} className="relative min-h-[200vh] bg-white">
      {/* Sticky Container */}
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center overflow-hidden px-4 md:px-8">
        
        {/* Top Small Gallery Row */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 md:gap-6">
          {topGallery.map((image, index) => (
            <div
              key={`top-${index}`}
              className="w-16 h-20 md:w-20 md:h-24 rounded-sm overflow-hidden shadow-md"
            >
              <ImageWithFallback
                src={image}
                alt={`Top artwork ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Middle Larger Gallery Row */}
        <div className="absolute top-32 md:top-36 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 md:gap-6">
          {middleGallery.map((image, index) => (
            <div
              key={`middle-${index}`}
              className="w-20 h-28 md:w-28 md:h-40 rounded-sm overflow-hidden shadow-lg"
            >
              <ImageWithFallback
                src={image}
                alt={`Middle artwork ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Main Title Split - ARTIOX */}
        <div className="relative flex items-center justify-center w-full mt-8">
          {/* Left Half - "STYL" */}
          <motion.div
            style={{ x: leftTitleX }}
            className="relative"
          >
            <h1
              className="text-[100px] md:text-[180px] lg:text-[280px] leading-none tracking-tighter"
              style={{ 
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontWeight: 900,
                color: '#000',
                position: 'relative'
              }}
            >
              STYL
              {/* Gradient fade mask on right edge */}
              <motion.div
                style={{ opacity: maskOpacity }}
                className="absolute top-0 right-0 w-20 md:w-32 h-full bg-gradient-to-l from-white to-transparent pointer-events-none"
              />
            </h1>
          </motion.div>

          {/* Right Half - "EUP" */}
          <motion.div
            style={{ x: rightTitleX }}
            className="relative"
          >
            <h1
              className="text-[100px] md:text-[180px] lg:text-[280px] leading-none tracking-tighter"
              style={{ 
                fontFamily: 'Impact, "Arial Black", sans-serif',
                fontWeight: 900,
                color: '#000',
                position: 'relative'
              }}
            >
              EUP
              {/* Gradient fade mask on left edge */}
              <motion.div
                style={{ opacity: maskOpacity }}
                className="absolute top-0 left-0 w-20 md:w-32 h-full bg-gradient-to-r from-white to-transparent pointer-events-none"
              />
            </h1>
          </motion.div>
        </div>

        {/* Right Side CTA Buttons */}
        <div className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 flex flex-col items-end space-y-4">
          {/* Arrow Pointer */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ 
              duration: 1.5, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="mb-2"
          >
            <ArrowDown className="w-8 h-8 md:w-12 md:h-12 rotate-[135deg]" strokeWidth={3} />
          </motion.div>

          {/* Price Badge */}
          <div className="text-right">
            <p className="text-xs md:text-sm">Get this</p>
            <p className="text-xl md:text-2xl">$29</p>
          </div>

          {/* Buttons */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="px-4 md:px-8 py-2 md:py-3 bg-black text-white text-xs md:text-sm rounded-full transition-all duration-300"
          >
            Unlock All Access
          </motion.button>
        </div>
      </div>
    </div>
  );
}