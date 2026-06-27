export const WHATSAPP_NUMBER =
  import.meta.env.VITE_WHATSAPP_NUMBER || "919999999999";

export function formatPrice(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getWhatsAppLink(productName) {
  const message = `Hi, I am interested in ${productName}. Please share more details.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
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
