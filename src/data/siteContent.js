import { productArtwork } from "../lib/artwork";

export const navItems = [
  { label: "Home", href: "/" },
  { label: "Shop / Products", href: "/products" },
  { label: "Custom Orders", href: "/custom-orders" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const cleanRoutes = [
  "/",
  "/products",
  "/products/custom-paintings",
  "/products/handmade-gifts",
  "/products/name-plates",
  "/products/home-decor",
  "/products/personalized-art",
  "/products/festive-occasion-gifts",
  "/custom-orders",
  "/about",
  "/contact",
  "/signin",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
  "/admin",
  "/thank-you",
];

export const categories = [
  {
    name: "Custom Paintings",
    slug: "custom-paintings",
    description:
      "Personal artwork made around your room, theme, memory, or gifting idea.",
    image: productArtwork("mandala", "Paintings"),
  },
  {
    name: "Handmade Gifts",
    slug: "handmade-gifts",
    description:
      "Gift-ready pieces with handcrafted finishes, names, dates, and messages.",
    image: productArtwork("festival", "Gifts"),
  },
  {
    name: "Name Plates",
    slug: "name-plates",
    description:
      "Door and desk name plates designed for homes, offices, and celebrations.",
    image: productArtwork("mdf", "Name"),
  },
  {
    name: "Home Decor",
    slug: "home-decor",
    description:
      "Warm decor accents for walls, shelves, entry corners, and festive styling.",
    image: productArtwork("wall", "Decor"),
  },
  {
    name: "Personalized Art",
    slug: "personalized-art",
    description:
      "Names, initials, quotes, colors, and motifs composed into one special piece.",
    image: productArtwork("mirror", "Personal"),
  },
  {
    name: "Festive / Occasion Gifts",
    slug: "festive-occasion-gifts",
    description:
      "Thoughtful handmade gifts for Diwali, weddings, housewarmings, and birthdays.",
    image: productArtwork("festival", "Festive"),
  },
];

export const featuredProducts = [
  {
    id: "custom-name-plate",
    name: "Custom Name Plate",
    category: "Name Plates",
    categorySlug: "name-plates",
    description:
      "A handmade name plate designed with your family name, color theme, and entryway style.",
    priceLabel: "Price on request",
    image: productArtwork("mdf", "Name Plate"),
    featured: true,
  },
  {
    id: "mandala-bottle-art",
    name: "Mandala Bottle Art",
    category: "Home Decor",
    categorySlug: "home-decor",
    description:
      "Decorative bottle art with mandala detailing for shelves, corners, and gifting.",
    priceLabel: "Price on request",
    image: productArtwork("bottle", "Bottle Art"),
    featured: true,
  },
  {
    id: "personalized-mini-painting",
    name: "Personalized Mini Painting",
    category: "Personalized Art",
    categorySlug: "personalized-art",
    description:
      "Small-format custom art for names, quotes, occasions, and memory-based gifts.",
    priceLabel: "Price on request",
    image: productArtwork("mandala", "Mini Art"),
    featured: true,
  },
  {
    id: "handmade-gift-box",
    name: "Handmade Gift Box",
    category: "Handmade Gifts",
    categorySlug: "handmade-gifts",
    description:
      "A curated handmade gift set planned around the receiver, occasion, and budget.",
    priceLabel: "Price on request",
    image: productArtwork("festival", "Gift Box"),
    featured: true,
  },
  {
    id: "floral-wall-plate",
    name: "Floral Wall Plate",
    category: "Home Decor",
    categorySlug: "home-decor",
    description:
      "Hand-painted wall plate with floral and metallic details for a warm decor corner.",
    priceLabel: "Price on request",
    image: productArtwork("wall", "Wall Plate"),
    featured: false,
  },
  {
    id: "festive-diya-hamper",
    name: "Festive Diya Hamper",
    category: "Festive / Occasion Gifts",
    categorySlug: "festive-occasion-gifts",
    description:
      "A festive handmade hamper for Diwali, housewarming, return gifts, and family gifting.",
    priceLabel: "Price on request",
    image: productArtwork("festival", "Hamper"),
    featured: false,
  },
  {
    id: "couple-initials-art",
    name: "Couple Initials Art",
    category: "Custom Paintings",
    categorySlug: "custom-paintings",
    description:
      "A personalized initials artwork for anniversaries, weddings, and bedroom decor.",
    priceLabel: "Price on request",
    image: productArtwork("mirror", "Initials"),
    featured: false,
  },
  {
    id: "kids-room-name-sign",
    name: "Kids Room Name Sign",
    category: "Name Plates",
    categorySlug: "name-plates",
    description:
      "A playful custom name sign with colors, icons, and themes matched to the room.",
    priceLabel: "Price on request",
    image: productArtwork("petal", "Name Sign"),
    featured: false,
  },
];

export const customOrderFields = [
  "Product type",
  "Size",
  "Color/theme",
  "Name/message to add",
  "Occasion",
  "Delivery timeline",
  "Budget range",
  "Reference image",
];

export const trustPoints = [
  "Handmade with care",
  "Customization available",
  "Perfect for gifting",
  "Direct WhatsApp support",
  "Unique designs",
  "Made with attention to detail",
];
