// Mock product data for Style Up e-commerce

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  rating: number;
  image: string;
  description: string;
  stock: number; // Available quantity in stock
  availableColors?: string[]; // Colors available for this product
  availableSizes?: string[]; // Sizes available for this product
  images?: string[]; // All images, the main one first
  originalPrice?: number; // Price before the discount
  discountPercentage?: number;
  reviewCount?: number;
  supplierId?: string; // ID of the supplier who added this product
}

export const fashionProducts: Product[] = [
  {
    id: "1",
    name: "Elegant Silk Dress",
    price: 189.99,
    category: "dresses",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
    description: "Luxurious silk dress perfect for elegant occasions",
    stock: 10,
    availableColors: ['Black', 'White', 'Red', 'Blue'],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: "2",
    name: "Classic Wool Coat",
    price: 299.99,
    category: "outerwear",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500",
    description: "Timeless wool coat for sophisticated style",
    stock: 5,
    availableColors: ['Black', 'Gray', 'Beige', 'Brown'],
    availableSizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: "3",
    name: "Minimalist White Blouse",
    price: 79.99,
    category: "tops",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=500",
    description: "Versatile white blouse for any occasion",
    stock: 20,
    availableColors: ['White', 'Black', 'Pink', 'Blue'],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: "4",
    name: "Premium Leather Bag",
    price: 249.99,
    category: "accessories",
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=500",
    description: "Handcrafted leather bag with elegant design",
    stock: 8,
    availableColors: ['Black', 'Brown', 'Beige']
  },
  {
    id: "5",
    name: "Designer Sunglasses",
    price: 159.99,
    category: "accessories",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500",
    description: "Stylish sunglasses with UV protection",
    stock: 15,
    availableColors: ['Black', 'Brown', 'Blue']
  },
  {
    id: "6",
    name: "Tailored Blazer",
    price: 219.99,
    category: "outerwear",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500",
    description: "Professional blazer with perfect fit",
    stock: 12,
    availableColors: ['Black', 'Navy', 'Gray', 'Beige'],
    availableSizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: "7",
    name: "Cashmere Sweater",
    price: 169.99,
    category: "tops",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500",
    description: "Luxurious cashmere for ultimate comfort",
    stock: 7,
    availableColors: ['Beige', 'Gray', 'Black', 'White'],
    availableSizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: "8",
    name: "Silk Scarf",
    price: 89.99,
    category: "accessories",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500",
    description: "Elegant silk scarf with timeless pattern",
    stock: 18,
    availableColors: ['Red', 'Blue', 'Pink', 'White']
  },
  {
    id: "9999",
    name: "Limited Edition Jacket",
    price: 349.99,
    category: "outerwear",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
    description: "Exclusive limited edition designer jacket - SOLD OUT",
    stock: 0
  }
];

export const decorationProducts: Product[] = [
  {
    id: "9",
    name: "Modern Wall Art",
    price: 129.99,
    category: "wall-decor",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1582037928769-181f2644ecb7?w=500",
    description: "Contemporary art piece for modern spaces",
    stock: 14
  },
  {
    id: "10",
    name: "Ambient Floor Lamp",
    price: 179.99,
    category: "lights",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500",
    description: "Elegant floor lamp with warm lighting",
    stock: 6
  },
  {
    id: "11",
    name: "Ceramic Vase Set",
    price: 89.99,
    category: "crafts",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=500",
    description: "Handcrafted ceramic vases in neutral tones",
    stock: 25
  },
  {
    id: "12",
    name: "Velvet Accent Chair",
    price: 449.99,
    category: "furniture",
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1519961655037-4db9e4953243?w=500",
    description: "Luxurious velvet chair for elegant interiors",
    stock: 3
  },
  {
    id: "13",
    name: "Geometric Wall Mirror",
    price: 159.99,
    category: "wall-decor",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1618220179428-22790b461013?w=500",
    description: "Modern geometric mirror design",
    stock: 11
  },
  {
    id: "14",
    name: "Pendant Light Fixture",
    price: 199.99,
    category: "lights",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=500",
    description: "Stylish pendant light for dining spaces",
    stock: 9
  },
  {
    id: "15",
    name: "Wooden Coffee Table",
    price: 399.99,
    category: "furniture",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=500",
    description: "Handcrafted solid wood coffee table",
    stock: 4
  },
  {
    id: "16",
    name: "Macrame Wall Hanging",
    price: 79.99,
    category: "crafts",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=500",
    description: "Bohemian macrame wall decoration",
    stock: 16
  }
];

export const accessoryProducts: Product[] = [
  {
    id: "17",
    name: "Gold Watch Collection",
    price: 349.99,
    category: "accessories",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500",
    description: "Luxury gold-plated timepiece",
    stock: 2
  },
  {
    id: "18",
    name: "Leather Wallet Set",
    price: 129.99,
    category: "accessories",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500",
    description: "Premium leather wallet with cardholder",
    stock: 10
  },
  {
    id: "19",
    name: "Pearl Necklace",
    price: 199.99,
    category: "accessories",
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500",
    description: "Elegant freshwater pearl necklace",
    stock: 6
  },
  {
    id: "20",
    name: "Designer Belt",
    price: 159.99,
    category: "accessories",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1624222247344-550fb60583f0?w=500",
    description: "Premium leather designer belt",
    stock: 8
  },
  {
    id: "21",
    name: "Diamond Earrings",
    price: 279.99,
    category: "accessories",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500",
    description: "Stunning diamond stud earrings",
    stock: 4
  },
  {
    id: "22",
    name: "Luxury Handbag",
    price: 399.99,
    category: "accessories",
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500",
    description: "Designer leather handbag",
    stock: 3
  },
  {
    id: "23",
    name: "Statement Ring",
    price: 149.99,
    category: "accessories",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500",
    description: "Bold statement cocktail ring",
    stock: 12
  },
  {
    id: "24",
    name: "Silk Tie Collection",
    price: 79.99,
    category: "accessories",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1589756823695-278bc8881f86?w=500",
    description: "Premium silk ties in various patterns",
    stock: 15
  }
];

export const furnitureProducts: Product[] = [
  {
    id: "25",
    name: "Modern Sectional Sofa",
    price: 1299.99,
    category: "furniture",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500",
    description: "Contemporary sectional with plush cushions",
    stock: 2
  },
  {
    id: "26",
    name: "Oak Dining Table",
    price: 899.99,
    category: "furniture",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=500",
    description: "Solid oak dining table for 6-8 people",
    stock: 5
  },
  {
    id: "27",
    name: "Ergonomic Office Chair",
    price: 549.99,
    category: "furniture",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500",
    description: "Premium ergonomic desk chair",
    stock: 8
  },
  {
    id: "28",
    name: "King Size Bed Frame",
    price: 1099.99,
    category: "furniture",
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500",
    description: "Luxury upholstered king bed frame",
    stock: 3
  },
  {
    id: "29",
    name: "Bookshelf Cabinet",
    price: 459.99,
    category: "furniture",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1594620302200-9a762244a156?w=500",
    description: "Modern bookshelf with storage",
    stock: 10
  },
  {
    id: "30",
    name: "Marble Side Table",
    price: 349.99,
    category: "furniture",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500",
    description: "Elegant marble top side table",
    stock: 6
  },
  {
    id: "31",
    name: "Velvet Loveseat",
    price: 799.99,
    category: "furniture",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1550254478-ead40cc54513?w=500",
    description: "Luxurious velvet loveseat",
    stock: 4
  },
  {
    id: "32",
    name: "Console Table",
    price: 429.99,
    category: "furniture",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1611269154421-4e27233ac5c7?w=500",
    description: "Modern entryway console table",
    stock: 12
  }
];

export const paintingProducts: Product[] = [
  {
    id: "33",
    name: "Abstract Canvas Art",
    price: 299.99,
    category: "paintings",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=500",
    description: "Contemporary abstract painting",
    stock: 8
  },
  {
    id: "34",
    name: "Landscape Oil Painting",
    price: 449.99,
    category: "paintings",
    rating: 5.0,
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500",
    description: "Hand-painted landscape on canvas",
    stock: 5
  },
  {
    id: "35",
    name: "Minimalist Line Art",
    price: 179.99,
    category: "paintings",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=500",
    description: "Modern minimalist line drawing",
    stock: 10
  },
  {
    id: "36",
    name: "Floral Watercolor",
    price: 229.99,
    category: "paintings",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=500",
    description: "Delicate watercolor floral art",
    stock: 7
  },
  {
    id: "37",
    name: "Geometric Art Print",
    price: 159.99,
    category: "paintings",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=500",
    description: "Bold geometric pattern print",
    stock: 12
  },
  {
    id: "38",
    name: "Portrait Canvas",
    price: 379.99,
    category: "paintings",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=500",
    description: "Classic portrait oil painting",
    stock: 3
  },
  {
    id: "39",
    name: "Beach Scene Artwork",
    price: 269.99,
    category: "paintings",
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=500",
    description: "Serene beach landscape painting",
    stock: 9
  },
  {
    id: "40",
    name: "Typography Art",
    price: 139.99,
    category: "paintings",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1582561424760-0321d75e81fa?w=500",
    description: "Inspirational typography canvas",
    stock: 15
  }
];

export const categories = {
  fashion: ["all", "dresses", "tops", "outerwear", "accessories"],
  decorations: ["all", "wall-decor", "lights", "furniture", "crafts"],
  accessories: ["all", "accessories"],
  furniture: ["all", "furniture"],
  paintings: ["all", "paintings"]
};