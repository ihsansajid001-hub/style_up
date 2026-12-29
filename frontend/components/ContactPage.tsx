import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, Instagram, Facebook, Send, Headphones, MessageCircle, HelpCircle } from 'lucide-react';
import { sendForm } from '../lib/contact-api-service';
import { toast } from 'sonner';

const FAQ = [
  ['Do I need an account to order?', 'Yes. Create a free account, then add an address during checkout.'],
  ['What does shipping cost?', 'Shipping is €15. It is free for orders over €100. The checkout shows the exact amount before you order.'],
  ['How do I follow my order?', 'Open Order History after signing in. It shows the status of each item and the tracking number once the supplier adds it.'],
  ['Can I return an item?', 'Send us a message with your order number and we will look at it with you.'],
  ['Is my payment real?', 'No. This is a demo store and no money is taken.'],
  ['How do I sell on Style Up?', 'Register as a supplier. An admin checks your account and your products before they appear in the shop.'],
];

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { hash, key } = useLocation();

  // The footer links to /contact#faq
  useEffect(() => {
    if (hash) scrollTo(hash.slice(1));
  }, [hash, key]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await sendForm('/contact/create.php', formData);
      toast.success('Message sent successfully!', {
        description: 'We will reply to your email address.',
      });
      setFormData({ name: '', email: '', message: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <h1 className="text-5xl md:text-6xl text-foreground">
            Get In Touch
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </motion.div>

        {/* Customer Care Hotline Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-12"
        >
          <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-accent/10 rounded-2xl p-8 md:p-10 border border-primary/30 shadow-lg">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <Headphones className="w-8 h-8 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl text-foreground mb-1">
                    Customer Support
                  </h2>
                  <p className="text-muted-foreground">
                    Send us a message and we will reply by email
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => scrollTo('contact-form')}
                  className="flex items-center space-x-3 px-8 py-4 bg-card border-2 border-primary text-primary rounded-full shadow-lg hover:shadow-xl transition-all"
                >
                  <MessageCircle className="w-5 h-5" />
                  <div className="text-left">
                    <p className="text-xs opacity-80">Contact Form</p>
                    <p className="font-semibold">Send a Message</p>
                  </div>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Support Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-3xl text-foreground text-center mb-8">
            How Can We Help You?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-all cursor-pointer"
              onClick={() => scrollTo('faq')}
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <HelpCircle className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl text-foreground mb-2">FAQs</h3>
              <p className="text-muted-foreground mb-4">
                Find answers to commonly asked questions about orders, shipping, and returns.
              </p>
              <span className="text-primary text-sm hover:underline">
                View FAQs →
              </span>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-all cursor-pointer"
              onClick={() => navigate('/order-tracking')}
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <MapPin className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl text-foreground mb-2">Track Order</h3>
              <p className="text-muted-foreground mb-4">
                Check the status of your order and find your tracking number.
              </p>
              <span className="text-primary text-sm hover:underline">
                Track Now →
              </span>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-all cursor-pointer"
              onClick={() => scrollTo('contact-form')}
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <MessageCircle className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl text-foreground mb-2">Ask Support</h3>
              <p className="text-muted-foreground mb-4">
                Is your question not in the list? Write to us with the contact form.
              </p>
              <span className="text-primary text-sm hover:underline">
                Write to Us →
              </span>
            </motion.div>
          </div>
        </motion.div>

        <section id="faq" className="mb-12 scroll-mt-24">
          <h2 className="text-3xl text-foreground text-center mb-8">Frequently Asked Questions</h2>
          <div className="max-w-3xl mx-auto space-y-3">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="bg-card rounded-xl p-5 border border-border">
                <summary className="text-foreground cursor-pointer">{question}</summary>
                <p className="text-muted-foreground mt-3">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <div id="contact-form" className="grid grid-cols-1 lg:grid-cols-2 gap-12 scroll-mt-24">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-card rounded-2xl p-8 border border-border shadow-lg">
              <h2 className="text-2xl text-foreground mb-6">Send us a message</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-foreground mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    placeholder="John Doe"
                  />
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-foreground mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    placeholder="john@example.com"
                  />
                </div>

                {/* Message Field */}
                <div>
                  <label htmlFor="message" className="block text-foreground mb-2">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
                    placeholder="Tell us what's on your mind..."
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                  whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                  className="w-full bg-primary text-primary-foreground px-6 py-4 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Send Message</span>
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* Contact Details */}
            <div className="bg-card rounded-2xl p-8 border border-border space-y-6">
              <h2 className="text-2xl text-foreground mb-2">Contact Information</h2>
              <p className="text-sm text-muted-foreground">Demo content: these contact details and hours are examples.</p>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-foreground mb-1">Email</h3>
                    <p className="text-muted-foreground">hello@styleup.com</p>
                    <p className="text-muted-foreground">support@styleup.com</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-foreground mb-1">Phone</h3>
                    <p className="text-muted-foreground">+1 (555) 123-4567</p>
                    <p className="text-muted-foreground">Mon-Fri, 9am-6pm EST</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-foreground mb-1">Address</h3>
                    <p className="text-muted-foreground">123 Style Avenue</p>
                    <p className="text-muted-foreground">New York, NY 10001</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="bg-card rounded-2xl p-8 border border-border">
              <h2 className="text-2xl text-foreground mb-6">Follow Us</h2>
              
              <div className="flex flex-wrap gap-4">
                <motion.a
                  href="#"
                  onClick={(e) => { e.preventDefault(); toast.info('This is a demo store, so there is no Instagram page yet.'); }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-3 px-6 py-3 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5 text-primary" />
                  <span className="text-foreground">Instagram</span>
                </motion.a>

                <motion.a
                  href="#"
                  onClick={(e) => { e.preventDefault(); toast.info('This is a demo store, so there is no Facebook page yet.'); }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-3 px-6 py-3 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5 text-primary" />
                  <span className="text-foreground">Facebook</span>
                </motion.a>

                <motion.a
                  href="#"
                  onClick={(e) => { e.preventDefault(); toast.info('This is a demo store, so there is no TikTok page yet.'); }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-3 px-6 py-3 rounded-full bg-primary/10 hover:bg-primary/20 transition-colors"
                  aria-label="TikTok"
                >
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span className="text-foreground">TikTok</span>
                </motion.a>
              </div>
            </div>

            {/* Business Hours */}
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 border border-border">
              <h2 className="text-2xl text-foreground mb-4">Business Hours</h2>
              <div className="space-y-2 text-muted-foreground">
                <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                <p>Saturday: 10:00 AM - 4:00 PM</p>
                <p>Sunday: Closed</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}