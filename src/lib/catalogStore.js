import {
  SUPABASE_STORAGE_BUCKET,
  assertSupabaseConfigured,
  logSupabaseError,
  supabase,
  toReadableSupabaseError,
} from "./supabase";
import { normalizeImages, normalizeTags, toSlug } from "./utils";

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

const settingRows = {
  storeName: "store_name",
  logoUrl: "logo_url",
  faviconUrl: "favicon_url",
  whatsappNumber: "whatsapp_number",
  etsyShopUrl: "etsy_shop_url",
  instagramUrl: "instagram_url",
  facebookUrl: "facebook_url",
  pinterestUrl: "pinterest_url",
  contactEmail: "contact_email",
  businessAddress: "business_address",
  shippingPolicy: "shipping_policy",
  taxRate: "tax_rate",
  currency: "currency",
  themeMode: "theme_mode",
  heroKicker: "hero_kicker",
  heroTitle: "hero_title",
  heroSubtitle: "hero_subtitle",
  heroCopy: "hero_copy",
  heroBackgroundImage: "hero_background_image",
  heroPrimaryLabel: "hero_primary_label",
  heroSecondaryLabel: "hero_secondary_label",
  announcementText: "announcement_text",
  footerText: "footer_text",
  themePrimaryColor: "theme_primary_color",
  themeAccentColor: "theme_accent_color",
  themeBackgroundColor: "theme_background_color",
  themeTextColor: "theme_text_color",
  metaPixelId: "meta_pixel_id",
  googleAnalyticsId: "google_analytics_id",
  googleTagManagerId: "google_tag_manager_id",
  robotsText: "robots_text",
  sitemapUrl: "sitemap_url",
};

function isPersistedProductId(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || ""),
  );
}

function runSupabaseRequest(context, request) {
  assertSupabaseConfigured();

  return request().catch((error) => {
    logSupabaseError(context, error);
    throw new Error(toReadableSupabaseError(error));
  });
}

function assertSupabaseResult(context, result) {
  if (result.error) {
    logSupabaseError(context, result.error);
    throw new Error(toReadableSupabaseError(result.error));
  }

  return result.data;
}

function sortedImageRows(rows = []) {
  return [...rows].sort(
    (a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0),
  );
}

function fromSupabaseProduct(row) {
  const imageRows = sortedImageRows(row.product_images || []);
  const images = imageRows.length
    ? imageRows.map((image) => image.url).filter(Boolean)
    : normalizeImages(row.images);

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    slug: row.slug || toSlug(row.name),
    size: row.size || "",
    price: Number(row.price || 0),
    comparePrice: Number(row.compare_price || 0),
    offerPrice: Number(row.offer_price || 0),
    shortDescription: row.short_description || "",
    description: row.description || "",
    images,
    image: images[0] || "",
    priceLabel:
      Number(row.offer_price || row.price || 0) > 0
        ? `Rs. ${Number(row.offer_price || row.price || 0).toLocaleString("en-IN")}`
        : "Price on request",
    tags: normalizeTags(row.tags),
    availability: row.availability || "Active",
    featured: Boolean(row.featured),
    festivalCollection: Boolean(row.festival_collection),
    bestSeller: Boolean(row.best_seller),
    trending: Boolean(row.trending),
    archived: Boolean(row.archived),
    scheduledPublishAt: row.scheduled_publish_at || "",
    metaTitle: row.meta_title || "",
    metaDescription: row.meta_description || "",
    sku: row.sku || "",
    barcode: row.barcode || "",
    stock: Number(row.stock || 0),
    lowStockThreshold: Number(row.low_stock_threshold || 3),
    visibility: row.visibility || "Online Store",
    material: row.material || "",
    dimensions: row.dimensions || "",
    weight: row.weight || "",
    colors: normalizeTags(row.colors),
    sizes: normalizeTags(row.sizes),
    collections: normalizeTags(row.collections),
    relatedProductIds: normalizeTags(row.related_product_ids),
    productVideoUrl: row.product_video_url || "",
    product360Url: row.product_360_url || "",
    viewCount: Number(row.view_count || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toSupabaseProduct(product) {
  const price = Number(product.price || 0);
  const offerPrice = Number(product.offerPrice || 0);
  return {
    name: String(product.name || "").trim(),
    category: String(product.category || "").trim(),
    slug: toSlug(product.slug || product.name),
    size: String(product.size || "").trim(),
    price,
    compare_price: Number(product.comparePrice || 0),
    offer_price: offerPrice,
    short_description: String(product.shortDescription || "").trim(),
    description: String(product.description || "").trim(),
    tags: normalizeTags(product.tags),
    availability: product.availability || "Draft",
    featured: Boolean(product.featured),
    festival_collection: Boolean(product.festivalCollection),
    best_seller: Boolean(product.bestSeller),
    trending: Boolean(product.trending),
    archived: Boolean(product.archived),
    scheduled_publish_at: product.scheduledPublishAt || null,
    meta_title: String(product.metaTitle || "").trim(),
    meta_description: String(product.metaDescription || "").trim(),
    sku: String(product.sku || "").trim(),
    barcode: String(product.barcode || "").trim(),
    stock: Number(product.stock || 0),
    low_stock_threshold: Number(product.lowStockThreshold || 3),
    visibility: String(product.visibility || "Online Store").trim(),
    material: String(product.material || "").trim(),
    dimensions: String(product.dimensions || "").trim(),
    weight: String(product.weight || "").trim(),
    colors: normalizeTags(product.colors),
    sizes: normalizeTags(product.sizes),
    collections: normalizeTags(product.collections),
    related_product_ids: normalizeTags(product.relatedProductIds),
    product_video_url: String(product.productVideoUrl || "").trim(),
    product_360_url: String(product.product360Url || "").trim(),
    updated_at: new Date().toISOString(),
  };
}

export async function getCatalogProducts() {
  return runSupabaseRequest("Load products", async () => {
    const result = await supabase
      .from("products")
      .select("*, product_images(id, url, sort_order)")
      .order("created_at", { ascending: false });

    return assertSupabaseResult("Load products", result).map(fromSupabaseProduct);
  });
}

export function subscribeToCatalogProducts(onProducts, onError) {
  let active = true;
  let refreshTimer = null;
  let pollingTimer = null;
  let channel = null;

  async function refreshProducts() {
    try {
      const products = await getCatalogProducts();
      if (active) onProducts(products);
    } catch (error) {
      if (active) onError?.(error);
    }
  }

  function queueRefresh() {
    if (refreshTimer) window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(refreshProducts, 160);
  }

  function startPolling() {
    if (pollingTimer) window.clearInterval(pollingTimer);
    pollingTimer = window.setInterval(refreshProducts, 30000);
  }

  refreshProducts();

  if (!supabase.channel) {
    startPolling();
    return () => {
      active = false;
      if (pollingTimer) window.clearInterval(pollingTimer);
    };
  }

  channel = supabase
    .channel("public-catalog-products")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "products" },
      queueRefresh,
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "product_images" },
      queueRefresh,
    )
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.warn("[Supabase] Realtime unavailable. Falling back to polling.");
        startPolling();
      }
    });

  return () => {
    active = false;
    if (refreshTimer) window.clearTimeout(refreshTimer);
    if (pollingTimer) window.clearInterval(pollingTimer);
    if (channel) supabase.removeChannel(channel);
  };
}

export async function saveCatalogProduct(product) {
  const cleanProduct = {
    ...product,
    images: normalizeImages(product.images),
    tags: normalizeTags(product.tags),
  };

  return runSupabaseRequest("Save product", async () => {
    const payload = toSupabaseProduct(cleanProduct);
    const query = isPersistedProductId(cleanProduct.id)
      ? supabase
          .from("products")
          .upsert({ id: cleanProduct.id, ...payload })
          .select("*")
          .single()
      : supabase.from("products").insert(payload).select("*").single();

    const savedProduct = assertSupabaseResult("Save product", await query);
    const productId = savedProduct.id;
    const images = normalizeImages(cleanProduct.images);

    const deleteResult = await supabase
      .from("product_images")
      .delete()
      .eq("product_id", productId);
    assertSupabaseResult("Replace product images", deleteResult);

    if (images.length) {
      const imageRows = images.map((url, index) => ({
        product_id: productId,
        url,
        sort_order: index,
      }));
      const insertResult = await supabase.from("product_images").insert(imageRows);
      assertSupabaseResult("Save product images", insertResult);
    }

    return fromSupabaseProduct({
      ...savedProduct,
      product_images: images.map((url, index) => ({
        url,
        sort_order: index,
      })),
    });
  });
}

export async function deleteCatalogProduct(productId) {
  return runSupabaseRequest("Delete product", async () => {
    const result = await supabase.from("products").delete().eq("id", productId);
    assertSupabaseResult("Delete product", result);
  });
}

export async function updateCatalogProducts(productIds, patch) {
  const ids = Array.from(productIds || []).filter(Boolean);
  if (!ids.length) return;

  return runSupabaseRequest("Bulk update products", async () => {
    const payload = {
      ...patch,
      updated_at: new Date().toISOString(),
    };
    const result = await supabase.from("products").update(payload).in("id", ids);
    assertSupabaseResult("Bulk update products", result);
  });
}

export async function duplicateCatalogProduct(product) {
  const copy = {
    ...product,
    id: undefined,
    name: `${product.name || "Product"} Copy`,
    slug: `${toSlug(product.name || "product")}-copy-${Date.now()}`,
    availability: "Draft",
    featured: false,
    viewCount: 0,
  };
  return saveCatalogProduct(copy);
}

export async function getCategories() {
  return runSupabaseRequest("Load categories", async () => {
    const result = await supabase
      .from("categories")
      .select("name")
      .order("name", { ascending: true });

    return assertSupabaseResult("Load categories", result).map((item) => item.name);
  });
}

export async function getCategoryRecords() {
  return runSupabaseRequest("Load category records", async () => {
    const result = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    return assertSupabaseResult("Load category records", result)
      .map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug || toSlug(row.name),
        parentId: row.parent_id || "",
        description: row.description || "",
        bannerUrl: row.banner_url || "",
        imageUrl: row.image_url || "",
        metaTitle: row.meta_title || "",
        metaDescription: row.meta_description || "",
        sortOrder: Number(row.sort_order || 0),
        isActive: row.is_active !== false,
        createdAt: row.created_at,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  });
}

export async function saveCategoryRecord(category) {
  const payload = {
    name: String(category.name || "").trim(),
    slug: toSlug(category.slug || category.name),
    parent_id: category.parentId || null,
    description: String(category.description || "").trim(),
    banner_url: String(category.bannerUrl || "").trim(),
    image_url: String(category.imageUrl || "").trim(),
    meta_title: String(category.metaTitle || "").trim(),
    meta_description: String(category.metaDescription || "").trim(),
    sort_order: Number(category.sortOrder || 0),
    is_active: category.isActive !== false,
  };

  if (!payload.name) {
    throw new Error("Category name is required.");
  }

  return runSupabaseRequest("Save category", async () => {
    const query = category.id
      ? supabase.from("categories").upsert({ id: category.id, ...payload }).select("*").single()
      : supabase.from("categories").insert(payload).select("*").single();
    return assertSupabaseResult("Save category", await query);
  });
}

export async function addCategory(name) {
  const cleanName = String(name || "").trim();
  if (!cleanName) return;

  return runSupabaseRequest("Add category", async () => {
    const result = await supabase
      .from("categories")
      .upsert({ name: cleanName }, { onConflict: "name" });
    assertSupabaseResult("Add category", result);
  });
}

export async function deleteCategory(name) {
  return runSupabaseRequest("Delete category", async () => {
    const result = await supabase.from("categories").delete().eq("name", name);
    assertSupabaseResult("Delete category", result);
  });
}

export async function deleteCategoryRecord(categoryId) {
  return runSupabaseRequest("Delete category", async () => {
    const result = await supabase.from("categories").delete().eq("id", categoryId);
    assertSupabaseResult("Delete category", result);
  });
}

export async function addEnquiry(productName, message) {
  const newEnquiry = {
    id: crypto.randomUUID(),
    productName,
    message,
    timestamp: new Date().toISOString(),
  };

  return runSupabaseRequest("Add enquiry", async () => {
    const result = await supabase.from("enquiries").insert({
      product_name: productName,
      message,
    });
    assertSupabaseResult("Add enquiry", result);
    return newEnquiry;
  });
}

export async function getEnquiries() {
  return runSupabaseRequest("Load enquiries", async () => {
    const result = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    return assertSupabaseResult("Load enquiries", result).map((row) => ({
      id: row.id,
      productName: row.product_name,
      message: row.message,
      timestamp: row.created_at,
    }));
  });
}

function fromCollection(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug || toSlug(row.name),
    type: row.collection_type || "Custom Collection",
    description: row.description || "",
    bannerUrl: row.banner_url || "",
    imageUrl: row.image_url || "",
    metaTitle: row.meta_title || "",
    metaDescription: row.meta_description || "",
    sortOrder: Number(row.sort_order || 0),
    isActive: row.is_active !== false,
    createdAt: row.created_at,
  };
}

export async function getCollections() {
  return runSupabaseRequest("Load collections", async () => {
    const result = await supabase
      .from("collections")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    return assertSupabaseResult("Load collections", result).map(fromCollection);
  });
}

export async function saveCollection(collection) {
  const payload = {
    name: String(collection.name || "").trim(),
    slug: toSlug(collection.slug || collection.name),
    collection_type: String(collection.type || "Custom Collection").trim(),
    description: String(collection.description || "").trim(),
    banner_url: String(collection.bannerUrl || "").trim(),
    image_url: String(collection.imageUrl || "").trim(),
    meta_title: String(collection.metaTitle || "").trim(),
    meta_description: String(collection.metaDescription || "").trim(),
    sort_order: Number(collection.sortOrder || 0),
    is_active: collection.isActive !== false,
  };

  if (!payload.name) {
    throw new Error("Collection name is required.");
  }

  return runSupabaseRequest("Save collection", async () => {
    const query = collection.id
      ? supabase.from("collections").upsert({ id: collection.id, ...payload }).select("*").single()
      : supabase.from("collections").insert(payload).select("*").single();
    return fromCollection(assertSupabaseResult("Save collection", await query));
  });
}

export async function deleteCollection(collectionId) {
  return runSupabaseRequest("Delete collection", async () => {
    const result = await supabase.from("collections").delete().eq("id", collectionId);
    assertSupabaseResult("Delete collection", result);
  });
}

export async function getOrders() {
  return runSupabaseRequest("Load orders", async () => {
    const result = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load orders", result).map((row) => ({
      id: row.id,
      orderNumber: row.order_number || String(row.id).slice(0, 8).toUpperCase(),
      customerName: row.customer_name || "-",
      customerEmail: row.customer_email || "-",
      customerPhone: row.customer_phone || "",
      totalAmount: Number(row.total_amount || 0),
      status: row.status || "Pending",
      paymentStatus: row.payment_status || "Pending",
      items: Array.isArray(row.items) ? row.items : [],
      notes: row.notes || "",
      timeline: Array.isArray(row.timeline) ? row.timeline : [],
      createdAt: row.created_at,
    }));
  });
}

export async function updateOrder(orderId, patch) {
  return runSupabaseRequest("Update order", async () => {
    const result = await supabase
      .from("orders")
      .update({
        status: patch.status,
        payment_status: patch.paymentStatus,
        notes: patch.notes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);
    assertSupabaseResult("Update order", result);
  });
}

export async function getCustomOrders() {
  return runSupabaseRequest("Load custom orders", async () => {
    const result = await supabase
      .from("custom_orders")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load custom orders", result).map((row) => ({
      id: row.id,
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      customerPhone: row.customer_phone || "",
      requirements: row.requirements,
      budget: row.budget || "",
      status: row.status || "Pending",
      assignedTo: row.assigned_to || "",
      adminReply: row.admin_reply || "",
      attachmentUrls: normalizeImages(row.attachment_urls),
      createdAt: row.created_at,
    }));
  });
}

export async function updateCustomOrder(orderId, patch) {
  return runSupabaseRequest("Update custom order", async () => {
    const result = await supabase
      .from("custom_orders")
      .update({
        status: patch.status,
        assigned_to: patch.assignedTo,
        admin_reply: patch.adminReply,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);
    assertSupabaseResult("Update custom order", result);
  });
}

export async function getProfiles() {
  return runSupabaseRequest("Load profiles", async () => {
    const result = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load profiles", result).map((row) => ({
      id: row.id,
      fullName: row.full_name || "-",
      email: row.email || "-",
      role: row.role || "customer",
      createdAt: row.created_at,
    }));
  });
}

export async function updateProfileRole(profileId, patch) {
  return runSupabaseRequest("Update profile", async () => {
    const result = await supabase
      .from("profiles")
      .update({
        role: patch.role,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profileId);
    assertSupabaseResult("Update profile", result);
  });
}

export async function getCustomers() {
  return runSupabaseRequest("Load customers", async () => {
    const result = await supabase
      .from("customers")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load customers", result).map((row) => ({
      id: row.id,
      userId: row.user_id || "",
      fullName: row.full_name || row.name || "-",
      email: row.email || "-",
      phone: row.phone || "",
      notes: row.notes || "",
      role: row.role || "customer",
      banned: Boolean(row.banned),
      addresses: Array.isArray(row.addresses) ? row.addresses : [],
      wishlist: Array.isArray(row.wishlist) ? row.wishlist : [],
      createdAt: row.created_at,
    }));
  });
}

export async function updateCustomer(customerId, patch) {
  return runSupabaseRequest("Update customer", async () => {
    const result = await supabase
      .from("customers")
      .update({
        notes: patch.notes,
        banned: Boolean(patch.banned),
        updated_at: new Date().toISOString(),
      })
      .eq("id", customerId);
    assertSupabaseResult("Update customer", result);
  });
}

function fromMediaRow(row) {
  return {
    id: row.id,
    name: row.name,
    folder: row.folder || "library",
    url: row.url,
    altText: row.alt_text || "",
    mimeType: row.mime_type || "",
    sizeBytes: Number(row.size_bytes || 0),
    usedIn: row.used_in || "",
    createdAt: row.created_at,
  };
}

export async function getReviews() {
  return runSupabaseRequest("Load reviews", async () => {
    const result = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load reviews", result).map((row) => ({
      id: row.id,
      productId: row.product_id || "",
      customerName: row.customer_name || "-",
      customerEmail: row.customer_email || "",
      rating: Number(row.rating || 0),
      comment: row.comment || "",
      status: row.status || "Pending",
      reply: row.reply || "",
      featured: Boolean(row.featured),
      images: normalizeImages(row.images),
      createdAt: row.created_at,
    }));
  });
}

export async function updateReview(reviewId, patch) {
  return runSupabaseRequest("Update review", async () => {
    const result = await supabase
      .from("reviews")
      .update({
        status: patch.status,
        reply: patch.reply,
        featured: Boolean(patch.featured),
        updated_at: new Date().toISOString(),
      })
      .eq("id", reviewId);
    assertSupabaseResult("Update review", result);
  });
}

async function compressImageFile(file) {
  if (!file?.type?.startsWith("image/")) return file;
  if (typeof document === "undefined") return file;

  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

  const maxSize = 1800;
  const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
  const width = Math.round(image.width * ratio);
  const height = Math.round(image.height * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, width, height);

  URL.revokeObjectURL(image.src);

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.84),
  );

  if (!blob || blob.size >= file.size) return file;

  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}

export async function uploadProductImages(files) {
  const fileList = Array.from(files || []);
  if (!fileList.length) return [];

  return runSupabaseRequest("Upload product images", async () => {
    const uploaded = [];

    for (const file of fileList) {
      const compressedFile = await compressImageFile(file);
      const safeName =
        toSlug(compressedFile.name.replace(/\.[^.]+$/, "")) || "image";
      const extension = compressedFile.name.includes(".")
        ? compressedFile.name.split(".").pop().toLowerCase()
        : "jpg";
      const path = `products/${crypto.randomUUID()}-${safeName}.${extension}`;
      const uploadResult = await supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .upload(path, compressedFile, {
          cacheControl: "31536000",
          upsert: false,
        });

      assertSupabaseResult("Upload product image", uploadResult);

      const { data } = supabase.storage
        .from(SUPABASE_STORAGE_BUCKET)
        .getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }

    return uploaded;
  });
}

export async function uploadMediaAssets(files, folder = "library") {
  const urls = await uploadProductImages(files);
  return runSupabaseRequest("Save media assets", async () => {
    const rows = urls.map((url) => ({
      name: decodeURIComponent(url.split("/").pop() || "media"),
      folder,
      url,
      mime_type: "image/jpeg",
      created_at: new Date().toISOString(),
    }));

    if (!rows.length) return [];
    const result = await supabase.from("media").insert(rows).select("*");
    return assertSupabaseResult("Save media assets", result).map(fromMediaRow);
  });
}

export async function getMediaAssets() {
  return runSupabaseRequest("Load media assets", async () => {
    const result = await supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load media assets", result).map(fromMediaRow);
  });
}

export async function saveMediaAsset(asset) {
  return runSupabaseRequest("Save media asset", async () => {
    const result = await supabase
      .from("media")
      .update({
        name: String(asset.name || "").trim(),
        folder: String(asset.folder || "library").trim(),
        alt_text: String(asset.altText || "").trim(),
        used_in: String(asset.usedIn || "").trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", asset.id);
    assertSupabaseResult("Save media asset", result);
  });
}

export async function deleteMediaAsset(assetId) {
  return runSupabaseRequest("Delete media asset", async () => {
    const result = await supabase.from("media").delete().eq("id", assetId);
    assertSupabaseResult("Delete media asset", result);
  });
}

function fromBanner(row) {
  return {
    id: row.id,
    title: row.title || "",
    subtitle: row.subtitle || "",
    imageUrl: row.image_url || "",
    buttonLabel: row.button_label || "",
    buttonUrl: row.button_url || "",
    placement: row.placement || "homepage",
    isActive: row.is_active !== false,
    startsAt: row.starts_at || "",
    endsAt: row.ends_at || "",
    sortOrder: Number(row.sort_order || 0),
    createdAt: row.created_at,
  };
}

export async function getBanners() {
  return runSupabaseRequest("Load banners", async () => {
    const result = await supabase
      .from("banners")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load banners", result).map(fromBanner);
  });
}

export async function saveBanner(banner) {
  const payload = {
    title: String(banner.title || "").trim(),
    subtitle: String(banner.subtitle || "").trim(),
    image_url: String(banner.imageUrl || "").trim(),
    button_label: String(banner.buttonLabel || "").trim(),
    button_url: String(banner.buttonUrl || "").trim(),
    placement: String(banner.placement || "homepage").trim(),
    is_active: banner.isActive !== false,
    starts_at: banner.startsAt || null,
    ends_at: banner.endsAt || null,
    sort_order: Number(banner.sortOrder || 0),
    updated_at: new Date().toISOString(),
  };

  if (!payload.title) {
    throw new Error("Banner title is required.");
  }

  return runSupabaseRequest("Save banner", async () => {
    const query = banner.id
      ? supabase.from("banners").upsert({ id: banner.id, ...payload }).select("*").single()
      : supabase.from("banners").insert(payload).select("*").single();
    return fromBanner(assertSupabaseResult("Save banner", await query));
  });
}

export async function deleteBanner(bannerId) {
  return runSupabaseRequest("Delete banner", async () => {
    const result = await supabase.from("banners").delete().eq("id", bannerId);
    assertSupabaseResult("Delete banner", result);
  });
}

export async function getHomepageSections() {
  return runSupabaseRequest("Load homepage sections", async () => {
    const result = await supabase
      .from("homepage_sections")
      .select("*")
      .order("sort_order", { ascending: true });
    return assertSupabaseResult("Load homepage sections", result).map((row) => ({
      id: row.id,
      sectionKey: row.section_key,
      title: row.title || "",
      subtitle: row.subtitle || "",
      content: row.content || {},
      imageUrl: row.image_url || "",
      isEnabled: row.is_enabled !== false,
      sortOrder: Number(row.sort_order || 0),
      updatedAt: row.updated_at,
    }));
  });
}

export async function saveHomepageSection(section) {
  const payload = {
    section_key: String(section.sectionKey || section.title || "").trim(),
    title: String(section.title || "").trim(),
    subtitle: String(section.subtitle || "").trim(),
    content: section.content || {},
    image_url: String(section.imageUrl || "").trim(),
    is_enabled: section.isEnabled !== false,
    sort_order: Number(section.sortOrder || 0),
    updated_at: new Date().toISOString(),
  };

  return runSupabaseRequest("Save homepage section", async () => {
    const query = section.id
      ? supabase.from("homepage_sections").upsert({ id: section.id, ...payload }).select("*").single()
      : supabase.from("homepage_sections").insert(payload).select("*").single();
    return assertSupabaseResult("Save homepage section", await query);
  });
}

export async function getTestimonials() {
  try {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) throw error;
    
    // Map to camelCase format if needed, but returning data directly as requested.
    // If the frontend breaks due to camelCase, we map it. Let's map it safely just in case.
    return (data || []).map((row) => ({
      id: row.id,
      customerName: row.customer_name,
      quote: row.quote,
      rating: Number(row.rating || 5),
      imageUrl: row.image_url || "",
      isFeatured: row.is_featured !== false,
      sortOrder: Number(row.sort_order || 0),
    }));
  } catch (error) {
    // Optional feature: silently fail
    return [];
  }
}

export async function saveTestimonial(testimonial) {
  const payload = {
    customer_name: String(testimonial.customerName || "").trim(),
    quote: String(testimonial.quote || "").trim(),
    rating: Number(testimonial.rating || 5),
    image_url: String(testimonial.imageUrl || "").trim(),
    is_featured: testimonial.isFeatured !== false,
    sort_order: Number(testimonial.sortOrder || 0),
  };

  return runSupabaseRequest("Save testimonial", async () => {
    const query = testimonial.id
      ? supabase.from("testimonials").upsert({ id: testimonial.id, ...payload }).select("*").single()
      : supabase.from("testimonials").insert(payload).select("*").single();
    return assertSupabaseResult("Save testimonial", await query);
  });
}

export async function deleteTestimonial(testimonialId) {
  return runSupabaseRequest("Delete testimonial", async () => {
    const result = await supabase.from("testimonials").delete().eq("id", testimonialId);
    assertSupabaseResult("Delete testimonial", result);
  });
}

export async function getDiscounts() {
  return runSupabaseRequest("Load discounts", async () => {
    const result = await supabase
      .from("discounts")
      .select("*")
      .order("created_at", { ascending: false });
    return assertSupabaseResult("Load discounts", result).map((row) => ({
      id: row.id,
      code: row.code,
      title: row.title || "",
      discountType: row.discount_type || "percentage",
      value: Number(row.value || 0),
      startsAt: row.starts_at || "",
      endsAt: row.ends_at || "",
      isActive: row.is_active !== false,
    }));
  });
}

export async function saveDiscount(discount) {
  const payload = {
    code: String(discount.code || "").trim().toUpperCase(),
    title: String(discount.title || "").trim(),
    discount_type: String(discount.discountType || "percentage").trim(),
    value: Number(discount.value || 0),
    starts_at: discount.startsAt || null,
    ends_at: discount.endsAt || null,
    is_active: discount.isActive !== false,
  };

  if (!payload.code) throw new Error("Discount code is required.");

  return runSupabaseRequest("Save discount", async () => {
    const query = discount.id
      ? supabase.from("discounts").upsert({ id: discount.id, ...payload }).select("*").single()
      : supabase.from("discounts").insert(payload).select("*").single();
    return assertSupabaseResult("Save discount", await query);
  });
}

export async function deleteDiscount(discountId) {
  return runSupabaseRequest("Delete discount", async () => {
    const result = await supabase.from("discounts").delete().eq("id", discountId);
    assertSupabaseResult("Delete discount", result);
  });
}

export async function getSiteSettings() {
  return runSupabaseRequest("Load settings", async () => {
    const result = await supabase
      .from("settings")
      .select("key, value");

    const rows = assertSupabaseResult("Load settings", result);
    return rows.reduce((settings, row) => {
      const settingName = Object.entries(settingRows).find(
        ([, key]) => key === row.key,
      )?.[0];
      if (!settingName) return settings;

      return {
        ...settings,
        [settingName]: String(row.value || "").trim(),
      };
    }, defaultSiteSettings);
  });
}

export async function saveSiteSettings(settings) {
  const cleanSettings = {
    storeName: String(settings.storeName || defaultSiteSettings.storeName).trim(),
    logoUrl: String(settings.logoUrl || "").trim(),
    faviconUrl: String(settings.faviconUrl || "").trim(),
    whatsappNumber: String(settings.whatsappNumber || "").replace(/\D/g, ""),
    etsyShopUrl: String(settings.etsyShopUrl || "").trim(),
    instagramUrl:
      String(settings.instagramUrl || "").trim() ||
      defaultSiteSettings.instagramUrl,
    facebookUrl: String(settings.facebookUrl || "").trim(),
    pinterestUrl: String(settings.pinterestUrl || "").trim(),
    contactEmail: String(settings.contactEmail || "").trim(),
    businessAddress: String(settings.businessAddress || "").trim(),
    shippingPolicy: String(settings.shippingPolicy || "").trim(),
    taxRate: String(settings.taxRate || "").trim(),
    currency: String(settings.currency || defaultSiteSettings.currency).trim(),
    themeMode: String(settings.themeMode || defaultSiteSettings.themeMode).trim(),
    heroKicker: String(settings.heroKicker || defaultSiteSettings.heroKicker).trim(),
    heroTitle: String(settings.heroTitle || defaultSiteSettings.heroTitle).trim(),
    heroSubtitle: String(
      settings.heroSubtitle || defaultSiteSettings.heroSubtitle,
    ).trim(),
    heroCopy: String(settings.heroCopy || defaultSiteSettings.heroCopy).trim(),
    heroBackgroundImage: String(
      settings.heroBackgroundImage || defaultSiteSettings.heroBackgroundImage,
    ).trim(),
    heroPrimaryLabel: String(
      settings.heroPrimaryLabel || defaultSiteSettings.heroPrimaryLabel,
    ).trim(),
    heroSecondaryLabel: String(
      settings.heroSecondaryLabel || defaultSiteSettings.heroSecondaryLabel,
    ).trim(),
    announcementText: String(settings.announcementText || "").trim(),
    footerText: String(settings.footerText || defaultSiteSettings.footerText).trim(),
    themePrimaryColor: String(
      settings.themePrimaryColor || defaultSiteSettings.themePrimaryColor,
    ).trim(),
    themeAccentColor: String(
      settings.themeAccentColor || defaultSiteSettings.themeAccentColor,
    ).trim(),
    themeBackgroundColor: String(
      settings.themeBackgroundColor || defaultSiteSettings.themeBackgroundColor,
    ).trim(),
    themeTextColor: String(
      settings.themeTextColor || defaultSiteSettings.themeTextColor,
    ).trim(),
    metaPixelId: String(settings.metaPixelId || "").trim(),
    googleAnalyticsId: String(settings.googleAnalyticsId || "").trim(),
    googleTagManagerId: String(settings.googleTagManagerId || "").trim(),
    robotsText: String(settings.robotsText || "").trim(),
    sitemapUrl: String(settings.sitemapUrl || "").trim(),
  };

  return runSupabaseRequest("Save settings", async () => {
    const rows = Object.entries(settingRows).map(([name, key]) => ({
      key,
      value: cleanSettings[name],
      updated_at: new Date().toISOString(),
    }));

    const result = await supabase
      .from("settings")
      .upsert(rows, { onConflict: "key" });
    assertSupabaseResult("Save settings", result);
    return cleanSettings;
  });
}
