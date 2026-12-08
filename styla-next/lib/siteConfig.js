
export const SITE_CONFIG = {
  // Brand Details
  brand: {
    name: "Styla",
    tagline: "Fashion that defines you.",
    logo: "/images/styla-logo.png",
  },

  // Website Theme
  theme: {
    primary: "#FF3F6C",
    secondary: "#282C3F",
    background: "#FFFFFF",
    surface: "#F5F5F6",
    text: "#282C3F",
    muted: "#696B79",
  },

  // Navbar Categories
  
navigation: [
  { label: "MEN", category: "Men" },
  { label: "WOMEN", category: "Women" },
  { label: "KIDS", category: "Kids" },
  { label: "FOOTWEAR", category: "Footwear" },
  { label: "ACCESSORIES", category: "Accessories" },
  { label: "NEW ARRIVALS", category: "New Arrivals" },
  { label: "OFFERS", category: "Offers" },
],


  // Mega Menu Dropdown
  megaMenu: {
    Men: [
      {
        title: "Topwear",
        items: [
          "T-Shirts",
          "Casual Shirts",
          "Formal Shirts",
          "Sweatshirts",
          "Jackets",
          "Blazers",
        ],
      },
      {
        title: "Bottomwear",
        items: [
          "Jeans",
          "Casual Trousers",
          "Formal Trousers",
          "Shorts",
          "Track Pants",
        ],
      },
      {
        title: "Footwear",
        items: [
          "Casual Shoes",
          "Sports Shoes",
          "Formal Shoes",
          "Sneakers",
          "Sandals",
        ],
      },
      {
        title: "Accessories",
        items: [
          "Watches",
          "Bags",
          "Belts",
          "Wallets",
          "Sunglasses",
        ],
      },
    ],

    Women: [
      {
        title: "Indian & Fusion Wear",
        items: [
          "Kurtas & Suits",
          "Sarees",
          "Ethnic Dresses",
          "Lehenga Cholis",
          "Dupattas",
        ],
      },
      {
        title: "Western Wear",
        items: [
          "Tops",
          "T-Shirts",
          "Dresses",
          "Jeans",
          "Trousers",
          "Skirts",
        ],
      },
      {
        title: "Footwear",
        items: [
          "Flats",
          "Heels",
          "Casual Shoes",
          "Boots",
          "Sports Shoes",
        ],
      },
      {
        title: "Accessories",
        items: [
          "Handbags",
          "Jewellery",
          "Watches",
          "Sunglasses",
          "Belts",
        ],
      },
    ],

    Kids: [
      {
        title: "Boys Clothing",
        items: [
          "T-Shirts",
          "Shirts",
          "Jeans",
          "Shorts",
          "Ethnic Wear",
        ],
      },
      {
        title: "Girls Clothing",
        items: [
          "Dresses",
          "Tops",
          "Skirts",
          "Jeans",
          "Ethnic Wear",
        ],
      },
      {
        title: "Footwear",
        items: [
          "Casual Shoes",
          "Sports Shoes",
          "Sandals",
          "Flip Flops",
        ],
      },
      {
        title: "Kids Accessories",
        items: [
          "Bags",
          "Watches",
          "Caps",
          "Socks",
        ],
      },
    ],

    Footwear: [
      {
        title: "Men's Footwear",
        items: [
          "Sneakers",
          "Casual Shoes",
          "Formal Shoes",
          "Sports Shoes",
          "Sandals",
        ],
      },
      {
        title: "Women's Footwear",
        items: [
          "Heels",
          "Flats",
          "Boots",
          "Sneakers",
          "Sports Shoes",
        ],
      },
      {
        title: "Popular",
        items: [
          "Running Shoes",
          "Walking Shoes",
          "Loafers",
          "Slippers",
        ],
      },
    ],

    Accessories: [
      {
        title: "Fashion Accessories",
        items: [
          "Watches",
          "Sunglasses",
          "Belts",
          "Caps",
          "Wallets",
        ],
      },
      {
        title: "Bags",
        items: [
          "Backpacks",
          "Handbags",
          "Sling Bags",
          "Travel Bags",
        ],
      },
      {
        title: "Jewellery",
        items: [
          "Earrings",
          "Necklaces",
          "Bracelets",
          "Rings",
        ],
      },
    ],
  },

// Homepage Hero Banners
banners: [
  {
    tag: "THE STYLE EDIT",
    title: "Your style. Your statement.",
    description:
      "Discover the latest trends and refresh your wardrobe with styles made for you.",
    offer: "UP TO 60% OFF",
    button: "EXPLORE NOW",
    category: "Women",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=85",
  },
  {
    tag: "MEN'S COLLECTION",
    title: "Dress sharp. Stay confident.",
    description:
      "Explore modern menswear, timeless essentials and effortless everyday looks.",
    offer: "UP TO 50% OFF",
    button: "SHOP MEN",
    category: "Men",
    image:
      "https://select-s3.agencypin.com/files/gallery/26584/expanded/gallery_model_DtOnA5ia3H1w.jpeg",
  },
  {
    tag: "STEP INTO STYLE",
    title: "Every step makes a statement.",
    description:
      "Discover sneakers and footwear that complete every look.",
    offer: "STARTING AT ₹999",
    button: "SHOP FOOTWEAR",
    category: "Footwear",
    image:
      "https://images.unsplash.com/photo-1614689540269-7f9315660d59?auto=format&fit=crop&w=1800&q=85",
  },
],
  // Homepage Section Content
  sections: {
    categories: {
      title: "Shop by Category",
      subtitle: "Find your next favourite look.",
    },

    deals: {
      title: "Deals of the Day",
      subtitle: "Your favourites at irresistible prices.",
    },

    trending: {
      title: "Trending Now",
      subtitle: "Styles everyone is talking about.",
    },

    newArrivals: {
      title: "New Arrivals",
      subtitle: "Fresh styles, just dropped.",
    },

    brands: {
      title: "Top Brands",
      subtitle: "Discover brands you love.",
    },
  },

  // Homepage Category Cards
  categoryCards: [
    {
      name: "Women",
      subtitle: "Explore Women's Fashion",
      image:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=85",
    },
    {
      name: "Men",
      subtitle: "Upgrade Your Style",
      image:
        "https://productimage.zegna.com/is/image/zegna/look-A17SS26-F?hei=549&wid=412",
    },
    {
      name: "Kids",
      subtitle: "Little Fashion Big Smiles",
      image:
        "https://images.unsplash.com/photo-1758782213532-bbb5fd89885e?auto=format&fit=crop&w=800&q=85",
    },
    {
      name: "Footwear",
      subtitle: "Step Into Style",
      image:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
    },
    {
      name: "Accessories",
      subtitle: "Complete Your Look",
      image:
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=85",
    },
  ],

  // Footer
  footer: {
    description:
      "Discover your style with Styla. Fashion, trends and everyday essentials in one place.",

    links: [
      "About Us",
      "Contact Us",
      "Privacy Policy",
      "Terms & Conditions",
      "Return Policy",
    ],

    copyright: "© 2026 Styla. All rights reserved.",
  },
};
