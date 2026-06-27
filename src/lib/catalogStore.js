import { demoProducts, defaultCategories } from "../data/demoProducts";
import { isSupabaseConfigured, STORAGE_BUCKET, supabase } from "./supabase";
import { normalizeImages, normalizeTags, toSlug } from "./utils";

const PRODUCTS_KEY = "tbg_products_v1";
const CATEGORIES_KEY = "tbg_categories_v1";
const DEMO_SESSION_KEY = "tbg_demo_admin_session";

function readLocalProducts() {
  const stored = localStorage.getItem(PRODUCTS_KEY);
  if (!stored) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(demoProducts));
    return demoProducts;
  }

  return JSON.parse(stored);
}

function writeLocalProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function readLocalCategories() {
  const stored = localStorage.getItem(CATEGORIES_KEY);
  if (!stored) {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(defaultCategories));
    return defaultCategories;
  }

  return JSON.parse(stored);
}

function writeLocalCategories(categories) {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

function fromSupabaseProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    size: row.size || "",
    price: Number(row.price || 0),
    description: row.description || "",
    images: normalizeImages(row.images),
    tags: normalizeTags(row.tags),
    availability: row.availability || "Available",
    featured: Boolean(row.featured),
    festivalCollection: Boolean(row.festival_collection),
    createdAt: row.created_at,
  };
}

function toSupabaseProduct(product) {
  return {
    id: product.id && !String(product.id).startsWith("demo-") ? product.id : undefined,
    name: product.name,
    category: product.category,
    size: product.size || "",
    price: Number(product.price || 0),
    description: product.description || "",
    images: normalizeImages(product.images),
    tags: normalizeTags(product.tags),
    availability: product.availability || "Available",
    featured: Boolean(product.featured),
    festival_collection: Boolean(product.festivalCollection),
  };
}

export async function getCatalogProducts() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data.map(fromSupabaseProduct);
  }

  return readLocalProducts().sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
  );
}

export async function saveCatalogProduct(product) {
  const cleanProduct = {
    ...product,
    id: product.id || crypto.randomUUID(),
    images: normalizeImages(product.images),
    tags: normalizeTags(product.tags),
    createdAt: product.createdAt || new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    const payload = toSupabaseProduct(cleanProduct);
    const query = cleanProduct.id && !String(cleanProduct.id).startsWith("demo-")
      ? supabase.from("products").upsert(payload).select().single()
      : supabase.from("products").insert(payload).select().single();

    const { data, error } = await query;
    if (error) throw error;
    return fromSupabaseProduct(data);
  }

  const products = readLocalProducts();
  const exists = products.some((item) => item.id === cleanProduct.id);
  const nextProducts = exists
    ? products.map((item) => (item.id === cleanProduct.id ? cleanProduct : item))
    : [cleanProduct, ...products];

  writeLocalProducts(nextProducts);
  return cleanProduct;
}

export async function deleteCatalogProduct(productId) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) throw error;
    return;
  }

  writeLocalProducts(readLocalProducts().filter((item) => item.id !== productId));
}

export async function getCategories() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from("categories")
      .select("name")
      .order("name", { ascending: true });

    if (error) throw error;
    return data.map((item) => item.name);
  }

  return readLocalCategories();
}

export async function addCategory(name) {
  const cleanName = String(name || "").trim();
  if (!cleanName) return;

  if (isSupabaseConfigured) {
    const { error } = await supabase
      .from("categories")
      .upsert({ name: cleanName }, { onConflict: "name" });
    if (error) throw error;
    return;
  }

  const categories = readLocalCategories();
  if (!categories.includes(cleanName)) {
    writeLocalCategories([...categories, cleanName]);
  }
}

export async function deleteCategory(name) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from("categories").delete().eq("name", name);
    if (error) throw error;
    return;
  }

  writeLocalCategories(readLocalCategories().filter((item) => item !== name));
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadProductImages(files) {
  const fileList = Array.from(files || []);
  if (!fileList.length) return [];

  if (isSupabaseConfigured) {
    const uploaded = [];

    for (const file of fileList) {
      const path = `products/${Date.now()}-${toSlug(file.name)}`;
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: false });

      if (error) throw error;

      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }

    return uploaded;
  }

  return Promise.all(fileList.map(fileToDataUrl));
}

export async function getAdminSession() {
  if (isSupabaseConfigured) {
    const { data } = await supabase.auth.getSession();
    return data.session;
  }

  return localStorage.getItem(DEMO_SESSION_KEY)
    ? { user: { email: import.meta.env.VITE_DEMO_ADMIN_EMAIL || "admin@thebottlegallery.com" } }
    : null;
}

export async function signInAdmin(email, password) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data.session;
  }

  const demoEmail = import.meta.env.VITE_DEMO_ADMIN_EMAIL || "admin@thebottlegallery.com";
  const demoPassword = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || "admin123";

  if (email === demoEmail && password === demoPassword) {
    localStorage.setItem(DEMO_SESSION_KEY, "true");
    return { user: { email } };
  }

  throw new Error("Invalid admin credentials");
}

export async function signOutAdmin() {
  if (isSupabaseConfigured) {
    await supabase.auth.signOut();
    return;
  }

  localStorage.removeItem(DEMO_SESSION_KEY);
}
