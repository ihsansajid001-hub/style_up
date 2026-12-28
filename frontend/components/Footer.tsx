import { useState } from 'react';
import { Instagram, Facebook, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAdminAuth } from '../lib/admin-auth-context';
import { sendForm } from '../lib/contact-api-service';
import { toast } from 'sonner';
import { InfoModal } from './InfoModal';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { admin } = useAdminAuth();
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [socialPlatform, setSocialPlatform] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendForm('/newsletter/subscribe.php', { email });
      toast.success('Thank you for subscribing!');
      setEmail('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to subscribe');
    }
  };

  const handleNavClick = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSocialClick = (e: React.MouseEvent, platform: string) => {
    e.preventDefault();
    setSocialPlatform(platform);
    setSocialModalOpen(true);
  };

  return (
    <footer className="bg-secondary/30 border-t border-border mt-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-4 mb-12">
          {/* Newsletter Subscription - Left side, compact */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-foreground font-semibold text-lg" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Stay Up To Date</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Subscribe for store updates.
            </p>
            <form onSubmit={handleSubscribe} className="relative pt-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full px-4 py-2.5 pr-12 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all text-sm"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 hover:bg-primary/10 rounded-md transition-colors group"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4 text-primary" />
              </button>
            </form>
          </div>

          {/* Empty space in the middle */}
          <div className="hidden lg:block lg:col-span-3"></div>

          {/* Quick Links - Right side */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-foreground font-bold text-base" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Quick Links</h4>
            <ul className="space-y-2.5">
              <li>
                <button 
                  onClick={() => handleNavClick('home')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Home
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNavClick('about')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Story
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNavClick('fashion')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Shop
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNavClick('contact')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Contact
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
            </ul>
          </div>

          {/* Categories - Right side */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-foreground font-bold text-base" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Categories</h4>
            <ul className="space-y-2.5">
              <li>
                <button 
                  onClick={() => handleNavClick('fashion')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Fashion
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
              <li>
                <button 
                  onClick={() => handleNavClick('decorations')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Decorations
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care - Right side */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-foreground font-bold text-base" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>Customer Care</h4>
            <ul className="space-y-2.5">
              <li>
                <a href="#" onClick={(e) => handleSocialClick(e, 'Terms & Conditions')} className="text-muted-foreground hover:text-primary transition-colors group relative inline-block text-sm">
                  Terms & Conditions
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </a>
              </li>
              <li>
                <a href="/contact#faq" onClick={(e) => { e.preventDefault(); onNavigate?.('contact#faq'); }} className="text-muted-foreground hover:text-primary transition-colors group relative inline-block text-sm">
                  Shipping & Returns
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </a>
              </li>
              <li>
                <a href="/contact#faq" onClick={(e) => { e.preventDefault(); onNavigate?.('contact#faq'); }} className="text-muted-foreground hover:text-primary transition-colors group relative inline-block text-sm">
                  FAQ
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </a>
              </li>
              <li>
                <button 
                  onClick={() => handleNavClick('contact')}
                  className="text-muted-foreground hover:text-primary transition-colors text-left group relative inline-block text-sm"
                >
                  Contact
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-6 pb-4 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Copyright */}
            <div className="text-muted-foreground text-sm order-2 md:order-1">
              © Style Up {currentYear}. All Rights Reserved.
            </div>

            {/* Social Icons */}
            <div className="flex items-center space-x-4 order-1 md:order-2">
              <motion.button
                onClick={(e) => handleSocialClick(e, 'Facebook')}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                className="w-10 h-10 rounded-full border border-border hover:border-primary flex items-center justify-center transition-colors group relative"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4 text-foreground" />
              </motion.button>
              <motion.button
                onClick={(e) => handleSocialClick(e, 'Instagram')}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                className="w-10 h-10 rounded-full border border-border hover:border-primary flex items-center justify-center transition-colors group relative"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4 text-foreground" />
              </motion.button>
              <motion.button
                onClick={(e) => handleSocialClick(e, 'X (Twitter)')}
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                className="w-10 h-10 rounded-full border border-border hover:border-primary flex items-center justify-center transition-colors group relative"
                aria-label="X (Twitter)"
              >
                <svg
                  className="w-4 h-4 text-foreground"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </motion.button>
            </div>
          </div>

          {/* Admin Access (Only visible when admin is logged in) */}
          {admin && (
            <div className="mt-6 pt-6 border-t border-border/30 text-center">
              <button
                onClick={() => handleNavClick('admin-dashboard')}
                className="text-xs text-muted-foreground/50 hover:text-primary transition-colors group relative inline-block"
              >
                Admin Portal
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Half-cut Watermark at the very bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 pointer-events-none select-none overflow-hidden w-full flex items-center justify-center">
        <div className="text-[80px] xs:text-[100px] sm:text-[120px] md:text-[150px] lg:text-[180px] xl:text-[220px] tracking-[0.15em] sm:tracking-[0.2em] text-foreground opacity-[0.12] whitespace-nowrap" style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: '700' }}>
          STYLEUP
        </div>
      </div>

      {/* Social Media Info Modal */}
      <InfoModal
        isOpen={socialModalOpen}
        onClose={() => setSocialModalOpen(false)}
        title={socialPlatform}
        message={`This is a demo store, so there is no ${socialPlatform} page yet.`}
      />
    </footer>
  );
}