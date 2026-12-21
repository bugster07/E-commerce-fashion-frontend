
export const CATS = [
  "All",
  "Men",
  "Women",
  "Kids",
  "Footwear",
  "Accessories",
];

export const PRODUCTS = [
  {
    id: 1,
    name: "Oversized Cotton Tee",
    brand: "Roadster Lane",
    cat: "Men",
    price: 499,
    mrp: 999,
    rating: 4.3,
    e: "👕",
    g: "from-sky-200 to-blue-300",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "White", value: "#FFFFFF" },
      { name: "Black", value: "#171717" },
      { name: "Sky Blue", value: "#7DD3FC" },
      { name: "Olive", value: "#75845C" },
    ],
  },
  {
    id: 2,
    name: "Slim Fit Denim Jeans",
    brand: "Urban Thread",
    cat: "Men",
    price: 1299,
    mrp: 2599,
    rating: 4.1,
    e: "👖",
    g: "from-indigo-200 to-indigo-400",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Dark Blue", value: "#263B69" },
      { name: "Light Blue", value: "#8CAED0" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 3,
    name: "Classic Oxford Shirt",
    brand: "Northline",
    cat: "Men",
    price: 899,
    mrp: 1799,
    rating: 4.4,
    e: "👔",
    g: "from-slate-200 to-slate-400",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "White", value: "#FFFFFF" },
      { name: "Blue", value: "#4776AB" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 4,
    name: "Running Sneakers",
    brand: "Stride Co",
    cat: "Footwear",
    price: 1999,
    mrp: 3999,
    rating: 4.5,
    e: "👟",
    g: "from-orange-200 to-red-300",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Red", value: "#DC2626" },
      { name: "White", value: "#FFFFFF" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 5,
    name: "Floral Maxi Dress",
    brand: "Bloom & Co",
    cat: "Women",
    price: 1499,
    mrp: 2999,
    rating: 4.6,
    e: "👗",
    g: "from-pink-200 to-rose-400",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Red", value: "#DC2626" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 6,
    name: "Cotton Kurta Set",
    brand: "Ethnica",
    cat: "Women",
    price: 1199,
    mrp: 2399,
    rating: 4.2,
    e: "🥻",
    g: "from-amber-200 to-orange-300",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Mustard", value: "#D6A32D" },
      { name: "Maroon", value: "#800020" },
      { name: "Green", value: "#477A52" },
    ],
  },
  {
    id: 7,
    name: "Block Heel Sandals",
    brand: "Stride Co",
    cat: "Footwear",
    price: 1099,
    mrp: 2199,
    rating: 4.0,
    e: "👡",
    g: "from-fuchsia-200 to-pink-300",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Pink", value: "#EC4899" },
      { name: "Beige", value: "#D6BFA5" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 8,
    name: "Leather Tote Bag",
    brand: "Carryall",
    cat: "Accessories",
    price: 1799,
    mrp: 3599,
    rating: 4.4,
    e: "👜",
    g: "from-yellow-200 to-amber-400",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Tan", value: "#B77945" },
      { name: "Black", value: "#171717" },
      { name: "Cream", value: "#F5E8D2" },
    ],
  },
  {
    id: 9,
    name: "Aviator Sunglasses",
    brand: "Shade Society",
    cat: "Accessories",
    price: 699,
    mrp: 1399,
    rating: 4.1,
    e: "🕶️",
    g: "from-teal-200 to-cyan-400",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Gold", value: "#D4AF37" },
      { name: "Silver", value: "#C0C0C0" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 10,
    name: "Analog Wrist Watch",
    brand: "Tickwell",
    cat: "Accessories",
    price: 2499,
    mrp: 4999,
    rating: 4.5,
    e: "⌚",
    g: "from-stone-200 to-stone-400",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Silver", value: "#C0C0C0" },
      { name: "Gold", value: "#D4AF37" },
      { name: "Black", value: "#171717" },
    ],
  },
  {
    id: 11,
    name: "Kids Dino Hoodie",
    brand: "Little Roar",
    cat: "Kids",
    price: 799,
    mrp: 1599,
    rating: 4.7,
    e: "🧥",
    g: "from-lime-200 to-green-300",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Green", value: "#4D8C55" },
      { name: "Blue", value: "#3B82F6" },
      { name: "Yellow", value: "#FACC15" },
    ],
  },
  {
    id: 12,
    name: "Kids Play Shorts",
    brand: "Little Roar",
    cat: "Kids",
    price: 399,
    mrp: 799,
    rating: 4.3,
    e: "🩳",
    g: "from-cyan-200 to-sky-300",
    image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Blue", value: "#3B82F6" },
      { name: "Black", value: "#171717" },
      { name: "Grey", value: "#9CA3AF" },
    ],
  },
  {
    id: 13,
    name: "Wool Winter Scarf",
    brand: "Northline",
    cat: "Accessories",
    price: 599,
    mrp: 1199,
    rating: 4.2,
    e: "🧣",
    g: "from-red-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Red", value: "#DC2626" },
      { name: "Beige", value: "#D6BFA5" },
      { name: "Grey", value: "#9CA3AF" },
    ],
  },
  {
    id: 14,
    name: "Denim Jacket",
    brand: "Urban Thread",
    cat: "Women",
    price: 1899,
    mrp: 3799,
    rating: 4.4,
    e: "🧥",
    g: "from-blue-200 to-indigo-300",
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Blue", value: "#4776AB" },
      { name: "Black", value: "#171717" },
      { name: "Light Blue", value: "#8CAED0" },
    ],
  },
  {
    id: 15,
    name: "Canvas Backpack",
    brand: "Carryall",
    cat: "Accessories",
    price: 1299,
    mrp: 2599,
    rating: 4.3,
    e: "🎒",
    g: "from-emerald-200 to-teal-300",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Olive", value: "#75845C" },
      { name: "Black", value: "#171717" },
      { name: "Beige", value: "#D6BFA5" },
    ],
  },
  {
    id: 16,
    name: "Formal Leather Shoes",
    brand: "Northline",
    cat: "Footwear",
    price: 2299,
    mrp: 4599,
    rating: 4.2,
    e: "👞",
    g: "from-neutral-300 to-neutral-500",
    image: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=800&q=85",
    colors: [
      { name: "Brown", value: "#8B5E3C" },
      { name: "Black", value: "#171717" },
      { name: "Tan", value: "#B77945" },
    ],

  },
  {
    id: 17,
    name: "Classic Polo T-Shirt",
    brand: "Roadster Lane",
    cat: "Men",
    price: 699,
    mrp: 1399,
    rating: 4.4,
    e: "👕",
    g: "from-blue-200 to-indigo-300",
    image: "https://images.unsplash.com/photo-1625910513413-5fc45c4f4f2d?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Navy", value: "#172554" },
      { name: "White", value: "#FFFFFF" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Navy: "https://images.unsplash.com/photo-1625910513413-5fc45c4f4f2d?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 18,
    name: "Relaxed Fit Cargo Pants",
    brand: "Urban Thread",
    cat: "Men",
    price: 1199,
    mrp: 2399,
    rating: 4.3,
    e: "👖",
    g: "from-stone-200 to-stone-400",
    image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=800&q=85",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Olive", value: "#75845C" },
      { name: "Black", value: "#171717" },
      { name: "Beige", value: "#D6BFA5" }
    ],
    colorImages: {
      Olive: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=85",
      Beige: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 19,
    name: "Casual Linen Shirt",
    brand: "Northline",
    cat: "Men",
    price: 999,
    mrp: 1999,
    rating: 4.5,
    e: "👔",
    g: "from-amber-100 to-orange-200",
    image: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Cream", value: "#F5E8D2" },
      { name: "Blue", value: "#4776AB" },
      { name: "White", value: "#FFFFFF" }
    ],
    colorImages: {
      Cream: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 20,
    name: "Slim Fit Chinos",
    brand: "Urban Thread",
    cat: "Men",
    price: 1099,
    mrp: 2199,
    rating: 4.2,
    e: "👖",
    g: "from-yellow-100 to-amber-300",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=85",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Beige", value: "#D6BFA5" },
      { name: "Navy", value: "#172554" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Beige: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=85",
      Navy: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 21,
    name: "Printed Casual Shirt",
    brand: "Roadster Lane",
    cat: "Men",
    price: 899,
    mrp: 1799,
    rating: 4.1,
    e: "👔",
    g: "from-green-200 to-teal-300",
    image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Green", value: "#477A52" },
      { name: "Blue", value: "#4776AB" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Green: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 22,
    name: "Men's Denim Jacket",
    brand: "Urban Thread",
    cat: "Men",
    price: 1799,
    mrp: 3599,
    rating: 4.6,
    e: "🧥",
    g: "from-blue-200 to-indigo-300",
    image: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Blue", value: "#4776AB" },
      { name: "Black", value: "#171717" },
      { name: "Light Blue", value: "#8CAED0" }
    ],
    colorImages: {
      Blue: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=800&q=85",
      "Light Blue": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 23,
    name: "Graphic Print Hoodie",
    brand: "Street Mode",
    cat: "Men",
    price: 1299,
    mrp: 2599,
    rating: 4.5,
    e: "🧥",
    g: "from-gray-200 to-slate-400",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Grey", value: "#9CA3AF" },
      { name: "Black", value: "#171717" },
      { name: "White", value: "#FFFFFF" }
    ],
    colorImages: {
      Grey: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 24,
    name: "Classic Formal Trousers",
    brand: "Northline",
    cat: "Men",
    price: 1399,
    mrp: 2799,
    rating: 4.3,
    e: "👖",
    g: "from-gray-200 to-slate-400",
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "Grey", value: "#9CA3AF" },
      { name: "Navy", value: "#172554" }
    ],
    colorImages: {
      Black: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85",
      Grey: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=85",
      Navy: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 25,
    name: "Basic Round Neck Tee",
    brand: "Street Mode",
    cat: "Men",
    price: 399,
    mrp: 799,
    rating: 4.2,
    e: "👕",
    g: "from-red-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Red", value: "#DC2626" },
      { name: "White", value: "#FFFFFF" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Red: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 26,
    name: "Checked Flannel Shirt",
    brand: "Northline",
    cat: "Men",
    price: 1099,
    mrp: 2199,
    rating: 4.4,
    e: "👔",
    g: "from-red-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Red", value: "#DC2626" },
      { name: "Blue", value: "#4776AB" },
      { name: "Green", value: "#477A52" }
    ],
    colorImages: {
      Red: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=85",
      Green: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 27,
    name: "Women's Wrap Dress",
    brand: "Bloom & Co",
    cat: "Women",
    price: 1599,
    mrp: 3199,
    rating: 4.7,
    e: "👗",
    g: "from-rose-200 to-pink-400",
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Black", value: "#171717" },
      { name: "Red", value: "#DC2626" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
      Red: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 28,
    name: "Women's Straight Fit Jeans",
    brand: "Urban Thread",
    cat: "Women",
    price: 1299,
    mrp: 2599,
    rating: 4.3,
    e: "👖",
    g: "from-indigo-200 to-blue-400",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85",
    sizes: ["26", "28", "30", "32", "34"],
    colors: [
      { name: "Blue", value: "#4776AB" },
      { name: "Black", value: "#171717" },
      { name: "Light Blue", value: "#8CAED0" }
    ],
    colorImages: {
      Blue: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85",
      "Light Blue": "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 29,
    name: "Elegant Satin Top",
    brand: "Bloom & Co",
    cat: "Women",
    price: 899,
    mrp: 1799,
    rating: 4.5,
    e: "👚",
    g: "from-pink-200 to-fuchsia-300",
    image: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Cream", value: "#F5E8D2" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85",
      Cream: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 30,
    name: "High Waist Wide Leg Pants",
    brand: "Urban Thread",
    cat: "Women",
    price: 1399,
    mrp: 2799,
    rating: 4.4,
    e: "👖",
    g: "from-stone-200 to-amber-300",
    image: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85",
    sizes: ["26", "28", "30", "32", "34"],
    colors: [
      { name: "Beige", value: "#D6BFA5" },
      { name: "Black", value: "#171717" },
      { name: "Brown", value: "#8B5E3C" }
    ],
    colorImages: {
      Beige: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85",
      Brown: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 31,
    name: "Floral Summer Top",
    brand: "Bloom & Co",
    cat: "Women",
    price: 799,
    mrp: 1599,
    rating: 4.2,
    e: "👚",
    g: "from-yellow-100 to-pink-300",
    image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Yellow", value: "#FACC15" },
      { name: "Pink", value: "#F9A8D4" },
      { name: "White", value: "#FFFFFF" }
    ],
    colorImages: {
      Yellow: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 32,
    name: "Pleated Midi Skirt",
    brand: "Bloom & Co",
    cat: "Women",
    price: 1199,
    mrp: 2399,
    rating: 4.5,
    e: "👗",
    g: "from-purple-200 to-pink-300",
    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Black", value: "#171717" },
      { name: "Purple", value: "#9333EA" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
      Purple: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 33,
    name: "Women's Casual Hoodie",
    brand: "Street Mode",
    cat: "Women",
    price: 1199,
    mrp: 2399,
    rating: 4.6,
    e: "🧥",
    g: "from-violet-200 to-purple-300",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Lavender", value: "#C4B5FD" },
      { name: "Grey", value: "#9CA3AF" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Lavender: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
      Grey: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 34,
    name: "Women's Denim Shorts",
    brand: "Urban Thread",
    cat: "Women",
    price: 899,
    mrp: 1799,
    rating: 4.1,
    e: "🩳",
    g: "from-blue-200 to-indigo-300",
    image: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85",
    sizes: ["26", "28", "30", "32"],
    colors: [
      { name: "Blue", value: "#4776AB" },
      { name: "Black", value: "#171717" },
      { name: "Light Blue", value: "#8CAED0" }
    ],
    colorImages: {
      Blue: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85",
      "Light Blue": "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 35,
    name: "Embroidered Kurti",
    brand: "Ethnica",
    cat: "Women",
    price: 1099,
    mrp: 2199,
    rating: 4.5,
    e: "🥻",
    g: "from-orange-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Orange", value: "#EA580C" },
      { name: "Green", value: "#477A52" },
      { name: "Maroon", value: "#800020" }
    ],
    colorImages: {
      Orange: "https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=800&q=85",
      Green: "https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=800&q=85",
      Maroon: "https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 36,
    name: "Women's Blazer",
    brand: "Northline",
    cat: "Women",
    price: 2199,
    mrp: 4399,
    rating: 4.6,
    e: "🧥",
    g: "from-stone-200 to-gray-400",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "Beige", value: "#D6BFA5" },
      { name: "Grey", value: "#9CA3AF" }
    ],
    colorImages: {
      Black: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=85",
      Beige: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=85",
      Grey: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 37,
    name: "Kids Printed T-Shirt",
    brand: "Little Roar",
    cat: "Kids",
    price: 399,
    mrp: 799,
    rating: 4.4,
    e: "👕",
    g: "from-yellow-200 to-orange-300",
    image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Yellow", value: "#FACC15" },
      { name: "Blue", value: "#3B82F6" },
      { name: "Red", value: "#DC2626" }
    ],
    colorImages: {
      Yellow: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
      Red: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 38,
    name: "Kids Denim Dungaree",
    brand: "Little Roar",
    cat: "Kids",
    price: 899,
    mrp: 1799,
    rating: 4.6,
    e: "👖",
    g: "from-blue-200 to-indigo-300",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Blue", value: "#4776AB" },
      { name: "Light Blue", value: "#8CAED0" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Blue: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
      "Light Blue": "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 39,
    name: "Kids Winter Jacket",
    brand: "Little Roar",
    cat: "Kids",
    price: 1499,
    mrp: 2999,
    rating: 4.5,
    e: "🧥",
    g: "from-cyan-200 to-blue-300",
    image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Blue", value: "#3B82F6" },
      { name: "Pink", value: "#F9A8D4" },
      { name: "Yellow", value: "#FACC15" }
    ],
    colorImages: {
      Blue: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85",
      Yellow: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 40,
    name: "Kids Cotton Joggers",
    brand: "Little Roar",
    cat: "Kids",
    price: 599,
    mrp: 1199,
    rating: 4.3,
    e: "👖",
    g: "from-gray-200 to-slate-300",
    image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Grey", value: "#9CA3AF" },
      { name: "Black", value: "#171717" },
      { name: "Blue", value: "#3B82F6" }
    ],
    colorImages: {
      Grey: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 41,
    name: "Kids Party Wear Dress",
    brand: "Little Roar",
    cat: "Kids",
    price: 1199,
    mrp: 2399,
    rating: 4.7,
    e: "👗",
    g: "from-pink-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Red", value: "#DC2626" },
      { name: "Purple", value: "#9333EA" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
      Red: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=85",
      Purple: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 42,
    name: "Kids Graphic Hoodie",
    brand: "Little Roar",
    cat: "Kids",
    price: 799,
    mrp: 1599,
    rating: 4.5,
    e: "🧥",
    g: "from-green-200 to-lime-300",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
    colors: [
      { name: "Green", value: "#477A52" },
      { name: "Yellow", value: "#FACC15" },
      { name: "Blue", value: "#3B82F6" }
    ],
    colorImages: {
      Green: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
      Yellow: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 43,
    name: "White Everyday Sneakers",
    brand: "Stride Co",
    cat: "Footwear",
    price: 1799,
    mrp: 3599,
    rating: 4.6,
    e: "👟",
    g: "from-gray-100 to-slate-300",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
    sizes: ["6", "7", "8", "9", "10"],
    colors: [
      { name: "White", value: "#FFFFFF" },
      { name: "Black", value: "#171717" },
      { name: "Grey", value: "#9CA3AF" }
    ],
    colorImages: {
      White: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
      Grey: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 44,
    name: "Classic Running Shoes",
    brand: "Stride Co",
    cat: "Footwear",
    price: 2199,
    mrp: 4399,
    rating: 4.7,
    e: "👟",
    g: "from-red-200 to-orange-300",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
    sizes: ["6", "7", "8", "9", "10", "11"],
    colors: [
      { name: "Red", value: "#DC2626" },
      { name: "Black", value: "#171717" },
      { name: "White", value: "#FFFFFF" }
    ],
    colorImages: {
      Red: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 45,
    name: "Women's White Sneakers",
    brand: "Stride Co",
    cat: "Footwear",
    price: 1899,
    mrp: 3799,
    rating: 4.5,
    e: "👟",
    g: "from-slate-100 to-gray-300",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
    sizes: ["4", "5", "6", "7", "8"],
    colors: [
      { name: "White", value: "#FFFFFF" },
      { name: "Pink", value: "#F9A8D4" },
      { name: "Beige", value: "#D6BFA5" }
    ],
    colorImages: {
      White: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
      Beige: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 46,
    name: "Men's Casual Loafers",
    brand: "Northline",
    cat: "Footwear",
    price: 1699,
    mrp: 3399,
    rating: 4.3,
    e: "👞",
    g: "from-amber-200 to-orange-300",
    image: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=85",
    sizes: ["6", "7", "8", "9", "10"],
    colors: [
      { name: "Brown", value: "#8B5E3C" },
      { name: "Black", value: "#171717" },
      { name: "Tan", value: "#B77945" }
    ],
    colorImages: {
      Brown: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=800&q=85",
      Tan: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 47,
    name: "Women's Running Shoes",
    brand: "Stride Co",
    cat: "Footwear",
    price: 1999,
    mrp: 3999,
    rating: 4.4,
    e: "👟",
    g: "from-pink-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
    sizes: ["4", "5", "6", "7", "8"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Black", value: "#171717" },
      { name: "White", value: "#FFFFFF" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 48,
    name: "Leather Chelsea Boots",
    brand: "Northline",
    cat: "Footwear",
    price: 2799,
    mrp: 5599,
    rating: 4.6,
    e: "🥾",
    g: "from-stone-300 to-neutral-500",
    image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=85",
    sizes: ["6", "7", "8", "9", "10"],
    colors: [
      { name: "Brown", value: "#8B5E3C" },
      { name: "Black", value: "#171717" },
      { name: "Tan", value: "#B77945" }
    ],
    colorImages: {
      Brown: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=85",
      Tan: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 49,
    name: "Classic Leather Wallet",
    brand: "Carryall",
    cat: "Accessories",
    price: 799,
    mrp: 1599,
    rating: 4.3,
    e: "👛",
    g: "from-amber-200 to-orange-300",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=85",
    sizes: [],
    colors: [
      { name: "Brown", value: "#8B5E3C" },
      { name: "Black", value: "#171717" },
      { name: "Tan", value: "#B77945" }
    ],
    colorImages: {
      Brown: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=85",
      Tan: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 50,
    name: "Minimal Crossbody Bag",
    brand: "Carryall",
    cat: "Accessories",
    price: 1299,
    mrp: 2599,
    rating: 4.5,
    e: "👜",
    g: "from-rose-200 to-pink-300",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
    sizes: [],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Black", value: "#171717" },
      { name: "Cream", value: "#F5E8D2" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
      Cream: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 51,
    name: "Classic Leather Belt",
    brand: "Carryall",
    cat: "Accessories",
    price: 599,
    mrp: 1199,
    rating: 4.2,
    e: "👔",
    g: "from-amber-200 to-stone-400",
    image: "https://images.unsplash.com/photo-1624222247344-550fb8e7bb3b?auto=format&fit=crop&w=800&q=85",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Brown", value: "#8B5E3C" },
      { name: "Black", value: "#171717" },
      { name: "Tan", value: "#B77945" }
    ],
    colorImages: {
      Brown: "https://images.unsplash.com/photo-1624222247344-550fb8e7bb3b?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1624222247344-550fb8e7bb3b?auto=format&fit=crop&w=800&q=85",
      Tan: "https://images.unsplash.com/photo-1624222247344-550fb8e7bb3b?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 52,
    name: "Classic Baseball Cap",
    brand: "Street Mode",
    cat: "Accessories",
    price: 499,
    mrp: 999,
    rating: 4.1,
    e: "🧢",
    g: "from-gray-200 to-slate-400",
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=85",
    sizes: ["Free Size"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "White", value: "#FFFFFF" },
      { name: "Navy", value: "#172554" }
    ],
    colorImages: {
      Black: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=85",
      Navy: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 53,
    name: "Premium Laptop Backpack",
    brand: "Carryall",
    cat: "Accessories",
    price: 1599,
    mrp: 3199,
    rating: 4.5,
    e: "🎒",
    g: "from-emerald-200 to-teal-300",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",
    sizes: [],
    colors: [
      { name: "Olive", value: "#75845C" },
      { name: "Black", value: "#171717" },
      { name: "Grey", value: "#9CA3AF" }
    ],
    colorImages: {
      Olive: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85",
      Grey: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 54,
    name: "Fashion Hoop Earrings",
    brand: "Gleam Studio",
    cat: "Accessories",
    price: 399,
    mrp: 799,
    rating: 4.4,
    e: "💍",
    g: "from-yellow-200 to-amber-400",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
    sizes: [],
    colors: [
      { name: "Gold", value: "#D4AF37" },
      { name: "Silver", value: "#C0C0C0" },
      { name: "Rose Gold", value: "#B76E79" }
    ],
    colorImages: {
      Gold: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
      Silver: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85",
      "Rose Gold": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 55,
    name: "Minimal Pendant Necklace",
    brand: "Gleam Studio",
    cat: "Accessories",
    price: 699,
    mrp: 1399,
    rating: 4.5,
    e: "📿",
    g: "from-yellow-200 to-orange-300",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=85",
    sizes: [],
    colors: [
      { name: "Gold", value: "#D4AF37" },
      { name: "Silver", value: "#C0C0C0" },
      { name: "Rose Gold", value: "#B76E79" }
    ],
    colorImages: {
      Gold: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=85",
      Silver: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=85",
      "Rose Gold": "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 56,
    name: "Polarized Sunglasses",
    brand: "Shade Society",
    cat: "Accessories",
    price: 999,
    mrp: 1999,
    rating: 4.4,
    e: "🕶️",
    g: "from-slate-200 to-gray-400",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=85",
    sizes: ["Free Size"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "Gold", value: "#D4AF37" },
      { name: "Silver", value: "#C0C0C0" }
    ],
    colorImages: {
      Black: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=85",
      Gold: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=85",
      Silver: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 57,
    name: "Women's Analog Watch",
    brand: "Tickwell",
    cat: "Accessories",
    price: 1899,
    mrp: 3799,
    rating: 4.6,
    e: "⌚",
    g: "from-stone-200 to-stone-400",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85",
    sizes: ["Free Size"],
    colors: [
      { name: "Gold", value: "#D4AF37" },
      { name: "Silver", value: "#C0C0C0" },
      { name: "Rose Gold", value: "#B76E79" }
    ],
    colorImages: {
      Gold: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85",
      Silver: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85",
      "Rose Gold": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 58,
    name: "Women's Knit Cardigan",
    brand: "Bloom & Co",
    cat: "Women",
    price: 1499,
    mrp: 2999,
    rating: 4.5,
    e: "🧥",
    g: "from-rose-200 to-pink-300",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Cream", value: "#F5E8D2" },
      { name: "Pink", value: "#F9A8D4" },
      { name: "Brown", value: "#8B5E3C" }
    ],
    colorImages: {
      Cream: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=85",
      Brown: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 59,
    name: "Men's Bomber Jacket",
    brand: "Street Mode",
    cat: "Men",
    price: 2299,
    mrp: 4599,
    rating: 4.6,
    e: "🧥",
    g: "from-gray-200 to-slate-400",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "Olive", value: "#75845C" },
      { name: "Brown", value: "#8B5E3C" }
    ],
    colorImages: {
      Black: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85",
      Olive: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85",
      Brown: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 60,
    name: "Women's Maxi Skirt",
    brand: "Bloom & Co",
    cat: "Women",
    price: 1299,
    mrp: 2599,
    rating: 4.3,
    e: "👗",
    g: "from-purple-200 to-pink-300",
    image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Purple", value: "#9333EA" },
      { name: "Black", value: "#171717" },
      { name: "Pink", value: "#F9A8D4" }
    ],
    colorImages: {
      Purple: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 61,
    name: "Men's Athletic Shorts",
    brand: "Stride Co",
    cat: "Men",
    price: 699,
    mrp: 1399,
    rating: 4.2,
    e: "🩳",
    g: "from-cyan-200 to-blue-300",
    image: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Black", value: "#171717" },
      { name: "Blue", value: "#3B82F6" },
      { name: "Grey", value: "#9CA3AF" }
    ],
    colorImages: {
      Black: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85",
      Blue: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85",
      Grey: "https://images.unsplash.com/photo-1506629905607-d9f7f5d1c6f0?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 62,
    name: "Women's Ribbed T-Shirt",
    brand: "Street Mode",
    cat: "Women",
    price: 599,
    mrp: 1199,
    rating: 4.4,
    e: "👚",
    g: "from-pink-200 to-rose-300",
    image: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "White", value: "#FFFFFF" },
      { name: "Black", value: "#171717" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1564257577-9d7c7b6a7b8e?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 63,
    name: "Women's Casual Shirt",
    brand: "Northline",
    cat: "Women",
    price: 999,
    mrp: 1999,
    rating: 4.3,
    e: "👔",
    g: "from-sky-200 to-blue-300",
    image: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=85",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Sky Blue", value: "#7DD3FC" },
      { name: "White", value: "#FFFFFF" },
      { name: "Pink", value: "#F9A8D4" }
    ],
    colorImages: {
      "Sky Blue": "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 64,
    name: "Kids Casual Sneakers",
    brand: "Little Roar",
    cat: "Footwear",
    price: 999,
    mrp: 1999,
    rating: 4.5,
    e: "👟",
    g: "from-blue-200 to-cyan-300",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
    sizes: ["1", "2", "3", "4", "5"],
    colors: [
      { name: "Blue", value: "#3B82F6" },
      { name: "White", value: "#FFFFFF" },
      { name: "Pink", value: "#F9A8D4" }
    ],
    colorImages: {
      Blue: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
      White: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85",
      Pink: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 65,
    name: "Women's Block Heel Pumps",
    brand: "Stride Co",
    cat: "Footwear",
    price: 1499,
    mrp: 2999,
    rating: 4.4,
    e: "👠",
    g: "from-rose-200 to-pink-300",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=85",
    sizes: ["4", "5", "6", "7", "8"],
    colors: [
      { name: "Pink", value: "#F9A8D4" },
      { name: "Black", value: "#171717" },
      { name: "Beige", value: "#D6BFA5" }
    ],
    colorImages: {
      Pink: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=85",
      Beige: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=85"
    }
  },
  {
    id: 66,
    name: "Women's Leather Handbag",
    brand: "Carryall",
    cat: "Accessories",
    price: 1999,
    mrp: 3999,
    rating: 4.6,
    e: "👜",
    g: "from-amber-200 to-orange-400",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
    sizes: [],
    colors: [
      { name: "Tan", value: "#B77945" },
      { name: "Black", value: "#171717" },
      { name: "Cream", value: "#F5E8D2" }
    ],
    colorImages: {
      Tan: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
      Black: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85",
      Cream: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85"
    }
  },

];
