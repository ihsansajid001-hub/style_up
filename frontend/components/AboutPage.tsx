import { motion } from 'framer-motion';
import { Heart, Users, Award, Sparkles, Target, Store, Briefcase } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function AboutPage() {
  const values = [
    {
      icon: Heart,
      title: 'Passion',
      description: 'We are passionate about bringing beauty and elegance into everyday life',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Building lasting relationships with our customers and partners',
    },
    {
      icon: Award,
      title: 'Quality',
      description: 'Uncompromising commitment to premium materials and craftsmanship',
    },
    {
      icon: Sparkles,
      title: 'Innovation',
      description: 'Constantly evolving to bring fresh, modern designs to market',
    },
  ];

  const achievements = [
    { number: '10K+', label: 'Happy Customers' },
    { number: '500+', label: 'Premium Products' },
    { number: '15+', label: 'Countries Served' },
    { number: '98%', label: 'Satisfaction Rate' },
  ];

  const reviews = [
    {
      name: 'Sarah Johnson',
      role: 'Interior Designer',
      review: 'Style Up has transformed my approach to home décor. The quality and aesthetic are unmatched!',
      rating: 5,
    },
    {
      name: 'Michael Chen',
      role: 'Fashion Enthusiast',
      review: 'Every piece from their fashion collection is a statement. Elegant, modern, and timeless.',
      rating: 5,
    },
    {
      name: 'Emma Williams',
      role: 'Homeowner',
      review: 'The attention to detail in their decorations is incredible. My space feels like a luxury hotel!',
      rating: 5,
    },
  ];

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
          <h1 className="text-5xl md:text-6xl text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            About Style Up
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Discover the story behind our passion for elegance and quality
          </p>
          <p className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Demo content: the founder, story, figures and quotes on this page are examples.
          </p>
        </motion.div>

        {/* Owner Introduction Section */}
        <section className="mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
                  alt="Business Owner"
                  className="w-full h-[500px] object-cover"
                />
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary rounded-full opacity-20 -z-10"></div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-block bg-primary/10 px-4 py-2 rounded-full">
                <span className="text-primary" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Meet the Founder</span>
              </div>
              
              <h2 className="text-4xl md:text-5xl text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Alexandra Bennett
              </h2>
              
              <p className="text-lg text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Founder & Creative Director
              </p>

              <div className="space-y-4 text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                <p className="leading-relaxed">
                  With over 15 years of experience in the fashion and interior design industry, Alexandra founded Style Up with a vision to bring premium, curated collections to those who appreciate the finer things in life.
                </p>
                <p className="leading-relaxed">
                  Her journey began in Paris, where she studied at the renowned École de la Chambre Syndicale de la Couture Parisienne. After working with several luxury brands across Europe, she realized her dream of creating a brand that seamlessly combines fashion, art, and home décor.
                </p>
                <p className="leading-relaxed">
                  "Style isn't just about what you wear or how you decorate—it's about expressing who you are. At Style Up, we believe everyone deserves to live beautifully."
                </p>
              </div>

              <div className="pt-4">
                <div className="flex items-center space-x-2 text-primary">
                  <Sparkles className="w-5 h-5" />
                  <span style={{ fontFamily: 'Cormorant Garamond, serif' }}>Creating beauty, one piece at a time</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Story Section */}
        <section className="mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl text-foreground mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Our Journey
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              From a small boutique to a global brand
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Welcome to Style Up
                </h3>
                <p className="text-muted-foreground leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Born from a passion for timeless design and elegant living, Style Up curates exceptional pieces that transform houses into homes and outfits into statements.
                </p>
                <p className="text-muted-foreground leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Our journey began in 2020 with a simple vision: to make premium fashion and sophisticated home décor accessible to those who appreciate the finer things in life. Every item in our collection is carefully selected to embody our commitment to quality, aesthetics, and sustainability.
                </p>
                <p className="text-muted-foreground leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Today, we work with artisans and designers from around the world, bringing you unique pieces that tell a story. From hand-painted artworks to sustainably sourced fashion, each product is chosen with care and intention.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-secondary/30 rounded-lg">
                  <Store className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl text-foreground">2020</div>
                  <div className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Founded</div>
                </div>
                <div className="text-center p-4 bg-secondary/30 rounded-lg">
                  <Target className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl text-foreground">500+</div>
                  <div className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Products</div>
                </div>
                <div className="text-center p-4 bg-secondary/30 rounded-lg">
                  <Briefcase className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl text-foreground">50+</div>
                  <div className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Partners</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="bg-secondary/50 rounded-xl p-8 border border-border space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Our Mission</h3>
                <p className="text-muted-foreground leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  To inspire and empower individuals to express their unique style through thoughtfully curated fashion and home décor that stands the test of time. We believe in creating products that not only look beautiful but also contribute to a more sustainable future.
                </p>
              </div>

              <div className="bg-secondary/50 rounded-xl p-8 border border-border space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-2xl text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Our Vision</h3>
                <p className="text-muted-foreground leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  To become the premier destination for those seeking to elevate their lifestyle with products that seamlessly blend modern aesthetics with timeless elegance. We envision a world where style and sustainability go hand in hand.
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden shadow-xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1581784878214-8d5596b98a01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBpbnRlcmlvciUyMGRlc2lnbnxlbnwxfHx8fDE3NjM0NDg0MDl8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Luxury interior"
                  className="w-full h-[300px] object-cover"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Values Section */}
        <section className="mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl text-foreground mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>Our Values</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -5 }}
                className="bg-card rounded-xl p-6 border border-border text-center space-y-4"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
                  <value.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>{value.title}</h3>
                <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>{value.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Achievements Section */}
        <section className="bg-secondary/30 rounded-3xl p-12 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl md:text-4xl text-foreground mb-3" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Our Impact
            </h2>
            <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Example figures, not real results
            </p>
          </motion.div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {achievements.map((achievement, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="text-center space-y-2"
              >
                <div className="text-4xl md:text-5xl text-primary" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  {achievement.number}
                </div>
                <div className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>{achievement.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl text-foreground mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>What Our Customers Say</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
              Example quotes, not real customers
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((review, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="bg-card rounded-xl p-6 border border-border space-y-4"
              >
                <div className="flex space-x-1">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Sparkles key={i} className="w-5 h-5 text-primary fill-primary" />
                  ))}
                </div>
                <p className="text-foreground italic" style={{ fontFamily: 'Cormorant Garamond, serif' }}>"{review.review}"</p>
                <div>
                  <div className="text-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>{review.name}</div>
                  <div className="text-sm text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>{review.role}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
