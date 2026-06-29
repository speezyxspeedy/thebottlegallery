const defaultSiteSettings = {
  storeName: "The Bottle Gallery",
  logoUrl: "",
  faviconUrl: "",
  whatsappNumber: "",
  etsyShopUrl: "",
  instagramUrl: "https://www.instagram.com/",
  facebookUrl: "",
  pinterestUrl: "",
  contactEmail: "",
  businessAddress: "",
  shippingPolicy: "",
  taxRate: "",
  currency: "INR",
  themeMode: "system",
  heroKicker: "Handmade art, custom creations & thoughtful gifts",
  heroTitle: "TBG",
  heroSubtitle: "Handmade Art, Custom Creations & Thoughtful Gifts",
  heroCopy:
    "Explore handcrafted products and personalized pieces made with creativity, care, and detail.",
  heroBackgroundImage: "/assets/hero-bottle-gallery.png",
  heroPrimaryLabel: "Shop on Etsy",
  heroSecondaryLabel: "Custom Order",
  announcementText: "",
  footerText:
    "Handmade art, custom creations, personalized gifts, name plates, and warm decor pieces.",
  themePrimaryColor: "#0f0c0a",
  themeAccentColor: "#d5b56f",
  themeBackgroundColor: "#fbf5ea",
  themeTextColor: "#211814",
  metaPixelId: "",
  googleAnalyticsId: "",
  googleTagManagerId: "",
  robotsText: "",
  sitemapUrl: "",
};

let siteSettings = { ...defaultSiteSettings };

export function setSiteSettings(settings = {}) {
  siteSettings = {
    ...defaultSiteSettings,
    ...settings,
    whatsappNumber: String(settings.whatsappNumber || "").replace(/\D/g, ""),
  };
}

export function getSiteSettingsSnapshot() {
  return { ...siteSettings };
}

export function getContactEmail() {
  return siteSettings.contactEmail || "";
}

export function getInstagramUrl() {
  return siteSettings.instagramUrl || defaultSiteSettings.instagramUrl;
}

export function getStoreName() {
  return siteSettings.storeName || defaultSiteSettings.storeName;
}

export function getHomepageContent() {
  return {
    heroKicker: siteSettings.heroKicker || defaultSiteSettings.heroKicker,
    heroTitle: siteSettings.heroTitle || defaultSiteSettings.heroTitle,
    heroSubtitle: siteSettings.heroSubtitle || defaultSiteSettings.heroSubtitle,
    heroCopy: siteSettings.heroCopy || defaultSiteSettings.heroCopy,
    heroBackgroundImage:
      siteSettings.heroBackgroundImage || defaultSiteSettings.heroBackgroundImage,
    heroPrimaryLabel:
      siteSettings.heroPrimaryLabel || defaultSiteSettings.heroPrimaryLabel,
    heroSecondaryLabel:
      siteSettings.heroSecondaryLabel || defaultSiteSettings.heroSecondaryLabel,
    announcementText: siteSettings.announcementText || "",
    footerText: siteSettings.footerText || defaultSiteSettings.footerText,
  };
}

export function hasWhatsAppNumber() {
  return Boolean(siteSettings.whatsappNumber);
}

export function formatPrice(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getWhatsAppLink(productName, extraMessage = "") {
  if (!hasWhatsAppNumber()) {
    return "/contact";
  }

  const message = [
    `Hi TBG, I am interested in ${productName}.`,
    extraMessage,
    "Please share more details.",
  ]
    .filter(Boolean)
    .join(" ");

  return `https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function getShopLink() {
  return siteSettings.etsyShopUrl || "/contact";
}

export function isExternalUrl(value) {
  return /^https?:\/\//i.test(value || "");
}

export function trackEvent(eventName, payload = {}) {
  if (!eventName) return;
  if (typeof window === "undefined") return;

  // Tracking placeholder: connect Meta Pixel, Google Analytics, or GTM here later.
  window.dispatchEvent(
    new CustomEvent("tbg:track", {
      detail: { eventName, payload },
    }),
  );
}

export function classNames(...values) {
  return values.filter(Boolean).join(" ");
}

export function normalizeTags(value) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }

  return String(value || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function normalizeImages(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (!value) {
    return [];
  }

  return String(value)
    .split(",")
    .map((image) => image.trim())
    .filter(Boolean);
}

export function productMatches(product, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  return [
    product.name,
    product.category,
    product.size,
    product.description,
    ...(product.tags || []),
  ]
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export function toSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
