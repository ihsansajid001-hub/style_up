export interface Painting {
  id: string;
  title: string;
  artist: string;
  price: number;
  image: string;
  style: string;
  size: string;
  orientation: string;
  colors: string;
  featured: boolean;
  inStock: boolean;
  dimensions: string;
  medium: string;
}

export const paintingsData: Painting[] = [
  // Abstract Paintings
  {
    id: 'p1',
    title: 'Golden Horizons',
    artist: 'Elena Rodriguez',
    price: 450,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800',
    style: 'abstract',
    size: 'large',
    orientation: 'landscape',
    colors: 'warm',
    featured: true,
    inStock: true,
    dimensions: '36" x 48"',
    medium: 'Acrylic on Canvas'
  },
  {
    id: 'p2',
    title: 'Ocean Dreams',
    artist: 'Marcus Chen',
    price: 320,
    image: 'https://images.unsplash.com/photo-1578301978162-7aae4d755744?w=800',
    style: 'abstract',
    size: 'medium',
    orientation: 'square',
    colors: 'cool',
    featured: true,
    inStock: true,
    dimensions: '30" x 30"',
    medium: 'Oil on Canvas'
  },
  {
    id: 'p3',
    title: 'Midnight Whispers',
    artist: 'Sophie Laurent',
    price: 280,
    image: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=800',
    style: 'abstract',
    size: 'medium',
    orientation: 'portrait',
    colors: 'monochrome',
    featured: false,
    inStock: true,
    dimensions: '24" x 36"',
    medium: 'Mixed Media'
  },
  {
    id: 'p4',
    title: 'Vibrant Energy',
    artist: 'Alex Rivera',
    price: 520,
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=800',
    style: 'abstract',
    size: 'large',
    orientation: 'landscape',
    colors: 'vibrant',
    featured: true,
    inStock: true,
    dimensions: '40" x 60"',
    medium: 'Acrylic on Canvas'
  },

  // Modern Paintings
  {
    id: 'p5',
    title: 'Urban Geometry',
    artist: 'David Kim',
    price: 380,
    image: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=800',
    style: 'modern',
    size: 'large',
    orientation: 'portrait',
    colors: 'monochrome',
    featured: false,
    inStock: true,
    dimensions: '30" x 40"',
    medium: 'Acrylic on Canvas'
  },
  {
    id: 'p6',
    title: 'Colorful Chaos',
    artist: 'Isabella Martinez',
    price: 420,
    image: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800',
    style: 'modern',
    size: 'medium',
    orientation: 'square',
    colors: 'vibrant',
    featured: true,
    inStock: true,
    dimensions: '32" x 32"',
    medium: 'Oil on Canvas'
  },
  {
    id: 'p7',
    title: 'Digital Dawn',
    artist: 'Chen Wei',
    price: 350,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
    style: 'modern',
    size: 'medium',
    orientation: 'landscape',
    colors: 'warm',
    featured: false,
    inStock: true,
    dimensions: '24" x 36"',
    medium: 'Digital Print'
  },

  // Minimalist Paintings
  {
    id: 'p8',
    title: 'Serenity',
    artist: 'Emma Thompson',
    price: 290,
    image: 'https://images.unsplash.com/photo-1582201957571-1a8d9e0f9b0f?w=800',
    style: 'minimalist',
    size: 'small',
    orientation: 'square',
    colors: 'earth',
    featured: true,
    inStock: true,
    dimensions: '20" x 20"',
    medium: 'Watercolor'
  },
  {
    id: 'p9',
    title: 'Balance',
    artist: 'James Park',
    price: 340,
    image: 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=800',
    style: 'minimalist',
    size: 'medium',
    orientation: 'portrait',
    colors: 'monochrome',
    featured: false,
    inStock: true,
    dimensions: '24" x 36"',
    medium: 'Acrylic on Canvas'
  },
  {
    id: 'p10',
    title: 'Zen Garden',
    artist: 'Yuki Tanaka',
    price: 310,
    image: 'https://images.unsplash.com/photo-1577720643272-265f08d16d37?w=800',
    style: 'minimalist',
    size: 'medium',
    orientation: 'landscape',
    colors: 'earth',
    featured: false,
    inStock: true,
    dimensions: '30" x 20"',
    medium: 'Ink on Paper'
  },

  // Contemporary Paintings
  {
    id: 'p11',
    title: 'Metropolitan Dreams',
    artist: 'Lucas Anderson',
    price: 480,
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=800',
    style: 'contemporary',
    size: 'large',
    orientation: 'landscape',
    colors: 'cool',
    featured: true,
    inStock: true,
    dimensions: '48" x 36"',
    medium: 'Mixed Media'
  },
  {
    id: 'p12',
    title: 'Emotional Burst',
    artist: 'Nina Foster',
    price: 395,
    image: 'https://images.unsplash.com/photo-1551192032-d59208dfce0c?w=800',
    style: 'contemporary',
    size: 'medium',
    orientation: 'square',
    colors: 'vibrant',
    featured: true,
    inStock: true,
    dimensions: '28" x 28"',
    medium: 'Acrylic on Canvas'
  },

  // Impressionist Paintings
  {
    id: 'p13',
    title: 'Sunset Boulevard',
    artist: 'Marie Dubois',
    price: 550,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800',
    style: 'impressionist',
    size: 'large',
    orientation: 'landscape',
    colors: 'warm',
    featured: true,
    inStock: true,
    dimensions: '40" x 50"',
    medium: 'Oil on Canvas'
  },
  {
    id: 'p14',
    title: 'Garden Path',
    artist: 'Pierre Moreau',
    price: 430,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
    style: 'impressionist',
    size: 'medium',
    orientation: 'portrait',
    colors: 'earth',
    featured: false,
    inStock: true,
    dimensions: '24" x 36"',
    medium: 'Oil on Canvas'
  },
  {
    id: 'p15',
    title: 'Riverbank',
    artist: 'Claude Bernard',
    price: 490,
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=800',
    style: 'impressionist',
    size: 'large',
    orientation: 'landscape',
    colors: 'cool',
    featured: false,
    inStock: true,
    dimensions: '36" x 48"',
    medium: 'Oil on Canvas'
  },

  // Nature & Landscape
  {
    id: 'p16',
    title: 'Mountain Majesty',
    artist: 'Sarah Woods',
    price: 410,
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
    style: 'landscape',
    size: 'large',
    orientation: 'landscape',
    colors: 'cool',
    featured: true,
    inStock: true,
    dimensions: '42" x 30"',
    medium: 'Oil on Canvas'
  },
  {
    id: 'p17',
    title: 'Desert Bloom',
    artist: 'Miguel Santos',
    price: 360,
    image: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800',
    style: 'landscape',
    size: 'medium',
    orientation: 'landscape',
    colors: 'warm',
    featured: false,
    inStock: true,
    dimensions: '30" x 24"',
    medium: 'Acrylic on Canvas'
  },
  {
    id: 'p18',
    title: 'Forest Whispers',
    artist: 'Anna Green',
    price: 385,
    image: 'https://images.unsplash.com/photo-1578301978162-7aae4d755744?w=800',
    style: 'landscape',
    size: 'medium',
    orientation: 'portrait',
    colors: 'earth',
    featured: false,
    inStock: true,
    dimensions: '24" x 36"',
    medium: 'Watercolor'
  },

  // Additional Pieces
  {
    id: 'p19',
    title: 'Cosmic Journey',
    artist: 'Raj Patel',
    price: 520,
    image: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=800',
    style: 'abstract',
    size: 'xlarge',
    orientation: 'landscape',
    colors: 'cool',
    featured: true,
    inStock: true,
    dimensions: '60" x 40"',
    medium: 'Acrylic on Canvas'
  },
  {
    id: 'p20',
    title: 'Autumn Reflections',
    artist: 'Emily Chen',
    price: 330,
    image: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=800',
    style: 'impressionist',
    size: 'medium',
    orientation: 'square',
    colors: 'warm',
    featured: false,
    inStock: true,
    dimensions: '30" x 30"',
    medium: 'Oil on Canvas'
  },
  {
    id: 'p21',
    title: 'Silent Storm',
    artist: 'Viktor Novak',
    price: 460,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800',
    style: 'contemporary',
    size: 'large',
    orientation: 'portrait',
    colors: 'monochrome',
    featured: true,
    inStock: true,
    dimensions: '36" x 48"',
    medium: 'Mixed Media'
  },
  {
    id: 'p22',
    title: 'Summer Breeze',
    artist: 'Laura Martinez',
    price: 295,
    image: 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=800',
    style: 'minimalist',
    size: 'small',
    orientation: 'landscape',
    colors: 'earth',
    featured: false,
    inStock: true,
    dimensions: '20" x 16"',
    medium: 'Watercolor'
  },
  {
    id: 'p23',
    title: 'Neon Nights',
    artist: 'Jordan Lee',
    price: 540,
    image: 'https://images.unsplash.com/photo-1577720643272-265f08d16d37?w=800',
    style: 'modern',
    size: 'xlarge',
    orientation: 'landscape',
    colors: 'vibrant',
    featured: true,
    inStock: true,
    dimensions: '60" x 48"',
    medium: 'Acrylic on Canvas'
  },
  {
    id: 'p24',
    title: 'Peaceful Valley',
    artist: 'Hannah Brooks',
    price: 375,
    image: 'https://images.unsplash.com/photo-1582201957571-1a8d9e0f9b0f?w=800',
    style: 'landscape',
    size: 'medium',
    orientation: 'landscape',
    colors: 'earth',
    featured: false,
    inStock: true,
    dimensions: '32" x 24"',
    medium: 'Oil on Canvas'
  }
];

export const artistsList = [
  'All Artists',
  'Elena Rodriguez',
  'Marcus Chen',
  'Sophie Laurent',
  'Alex Rivera',
  'David Kim',
  'Isabella Martinez',
  'Chen Wei',
  'Emma Thompson',
  'James Park',
  'Yuki Tanaka',
  'Lucas Anderson',
  'Nina Foster',
  'Marie Dubois',
  'Pierre Moreau',
  'Claude Bernard',
  'Sarah Woods',
  'Miguel Santos',
  'Anna Green',
  'Raj Patel',
  'Emily Chen',
  'Viktor Novak',
  'Laura Martinez',
  'Jordan Lee',
  'Hannah Brooks'
];
