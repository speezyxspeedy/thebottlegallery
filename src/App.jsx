import { useEffect, useMemo, useState } from "react";
import AdminDashboard from "./components/admin/AdminDashboard";
import ProductModal from "./components/catalog/ProductModal";
import AboutSection from "./components/sections/AboutSection";
import CatalogSection from "./components/sections/CatalogSection";
import CategorySection from "./components/sections/CategorySection";
import ContactSection from "./components/sections/ContactSection";
import FeaturedSection from "./components/sections/FeaturedSection";
import FestivalSection from "./components/sections/FestivalSection";
import Footer from "./components/sections/Footer";
import GallerySection from "./components/sections/GallerySection";
import Header from "./components/sections/Header";
import HeroSection from "./components/sections/HeroSection";
import TestimonialsSection from "./components/sections/TestimonialsSection";
import {
  addCategory,
  deleteCatalogProduct,
  deleteCategory,
  getAdminSession,
  getCatalogProducts,
  getCategories,
  saveCatalogProduct,
  signInAdmin,
  signOutAdmin,
  uploadProductImages,
} from "./lib/catalogStore";
import { isSupabaseConfigured } from "./lib/supabase";

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mode, setMode] = useState("site");
  const [adminSession, setAdminSession] = useState(null);
  const [notice, setNotice] = useState("");

  async function refreshCatalog() {
    const [nextProducts, nextCategories] = await Promise.all([
      getCatalogProducts(),
      getCategories(),
    ]);
    setProducts(nextProducts);
    setCategories(nextCategories);
  }

  useEffect(() => {
    async function boot() {
      try {
        await refreshCatalog();
        setAdminSession(await getAdminSession());
      } catch (error) {
        setNotice(error.message || "Catalog failed to load.");
      } finally {
        setLoading(false);
      }
    }

    boot();
  }, []);

  const analytics = useMemo(
    () => ({
      total: products.length,
      available: products.filter((product) => product.availability === "Available")
        .length,
      soldOut: products.filter((product) => product.availability === "Sold Out").length,
      categories: categories.length,
    }),
    [products, categories],
  );

  async function handleSaveProduct(product) {
    await saveCatalogProduct(product);
    await refreshCatalog();
    setNotice("Product saved and catalog updated.");
  }

  async function handleDeleteProduct(productId) {
    await deleteCatalogProduct(productId);
    await refreshCatalog();
    setNotice("Product deleted.");
  }

  async function handleAddCategory(name) {
    await addCategory(name);
    await refreshCatalog();
  }

  async function handleDeleteCategory(name) {
    await deleteCategory(name);
    await refreshCatalog();
  }

  async function handleLogin(email, password) {
    const session = await signInAdmin(email, password);
    setAdminSession(session);
  }

  async function handleLogout() {
    await signOutAdmin();
    setAdminSession(null);
    setMode("site");
  }

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-porcelain text-espresso">
      <Header
        mode={mode}
        onModeChange={setMode}
        isAdmin={Boolean(adminSession)}
      />

      {notice && (
        <div className="fixed left-1/2 top-20 z-50 w-[min(92vw,520px)] -translate-x-1/2 rounded-full border border-champagne/50 bg-ink/90 px-5 py-3 text-center text-sm text-porcelain shadow-glow backdrop-blur">
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-champagne"
            onClick={() => setNotice("")}
            aria-label="Close notification"
          >
            x
          </button>
          {notice}
        </div>
      )}

      {mode === "admin" ? (
        <AdminDashboard
          products={products}
          categories={categories}
          analytics={analytics}
          session={adminSession}
          isSupabaseConfigured={isSupabaseConfigured}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onUploadImages={uploadProductImages}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onPreviewProduct={setSelectedProduct}
        />
      ) : (
        <main>
          <HeroSection />
          <FeaturedSection products={products} onViewProduct={setSelectedProduct} />
          <CategorySection
            categories={categories}
            products={products}
            onExplore={() => document.getElementById("catalog")?.scrollIntoView()}
          />
          <CatalogSection
            products={products}
            categories={categories}
            onViewProduct={setSelectedProduct}
          />
          <FestivalSection products={products} onViewProduct={setSelectedProduct} />
          <GallerySection products={products} />
          <AboutSection analytics={analytics} />
          <TestimonialsSection />
          <ContactSection />
        </main>
      )}

      <Footer onAdmin={() => setMode("admin")} />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-boho-radial px-6 text-center text-espresso">
      <div className="space-y-5">
        <div className="mx-auto h-20 w-20 animate-pulse rounded-full border border-champagne/70 bg-white/35 shadow-glow backdrop-blur" />
        <div>
          <p className="font-display text-4xl">The Bottle Gallery</p>
          <p className="mt-2 text-sm uppercase tracking-[0.36em] text-bronze">
            Curating handmade decor
          </p>
        </div>
      </div>
    </div>
  );
}
