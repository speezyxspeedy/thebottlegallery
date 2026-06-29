import { useEffect, useMemo, useState } from "react";
import AdminDashboard from "../components/admin/AdminDashboard";
import ProductModal from "../components/catalog/ProductModal";
import AuthNotice from "../components/auth/AuthNotice";
import { useAuth } from "../hooks/useAuth";
import {
  addCategory,
  deleteCatalogProduct,
  deleteCategory,
  deleteCategoryRecord,
  deleteBanner,
  deleteCollection,
  deleteDiscount,
  deleteMediaAsset,
  deleteTestimonial,
  duplicateCatalogProduct,
  getBanners,
  getCatalogProducts,
  getCategoryRecords,
  getCollections,
  getCustomers,
  getCustomOrders,
  getDiscounts,
  getEnquiries,
  getHomepageSections,
  getMediaAssets,
  getOrders,
  getProfiles,
  getReviews,
  getSiteSettings,
  getTestimonials,
  saveCatalogProduct,
  saveBanner,
  saveCategoryRecord,
  saveCollection,
  saveDiscount,
  saveHomepageSection,
  saveMediaAsset,
  saveSiteSettings,
  saveTestimonial,
  updateCatalogProducts,
  updateCustomer,
  updateCustomOrder,
  updateOrder,
  updateReview,
  uploadMediaAssets,
  uploadProductImages,
  updateProfileRole,
} from "../lib/catalogStore";
import { setSiteSettings } from "../lib/utils";

const emptyCms = {
  products: [],
  categories: [],
  categoryRecords: [],
  enquiries: [],
  collections: [],
  orders: [],
  customOrders: [],
  customers: [],
  profiles: [],
  reviews: [],
  mediaAssets: [],
  homepageSections: [],
  testimonials: [],
  discounts: [],
  banners: [],
  settings: null,
};

export default function AdminPage({ onNavigate }) {
  const { session, signOut } = useAuth();
  const [cms, setCms] = useState(emptyCms);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState([]);

  const analytics = useMemo(
    () => ({
      total: cms.products.length,
      available: cms.products.filter((product) => product.availability === "Active")
        .length,
      draft: cms.products.filter((product) => product.availability === "Draft").length,
      soldOut: cms.products.filter((product) => product.availability === "Sold Out").length,
      featured: cms.products.filter((product) => product.featured).length,
      categories: cms.categoryRecords.length || cms.categories.length,
      orders: cms.orders.length,
      customOrders: cms.customOrders.length,
      customers: cms.customers.length,
      pendingEnquiries: cms.enquiries.length + cms.customOrders.filter((order) => order.status === "Pending").length,
      revenue: cms.orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0),
    }),
    [cms],
  );

  async function refreshCatalog() {
    const nextWarnings = [];
    const [nextProducts, nextCategoryRecords, nextEnquiries, nextSettings] =
      await Promise.all([
        getCatalogProducts(),
        getCategoryRecords(),
        getEnquiries(),
        getSiteSettings(),
      ]);

    async function optional(label, loader) {
      try {
        return await loader();
      } catch (loadError) {
        nextWarnings.push(`${label}: ${loadError.message || "not available yet"}`);
        return [];
      }
    }

    const [
      nextCollections,
      nextOrders,
      nextCustomOrders,
      nextCustomers,
      nextReviews,
      nextMediaAssets,
      nextHomepageSections,
      nextBanners,
      nextTestimonials,
      nextDiscounts,
      nextProfiles,
    ] = await Promise.all([
      optional("Collections", getCollections),
      optional("Orders", getOrders),
      optional("Custom orders", getCustomOrders),
      optional("Customers", getCustomers),
      optional("Reviews", getReviews),
      optional("Media library", getMediaAssets),
      optional("Homepage builder", getHomepageSections),
      optional("Banner manager", getBanners),
      optional("Testimonials", getTestimonials),
      optional("Discounts", getDiscounts),
      optional("Profiles", getProfiles),
    ]);

    const nextCategories = nextCategoryRecords.map((category) => category.name);
    setCms({
      products: nextProducts,
      categories: nextCategories,
      categoryRecords: nextCategoryRecords,
      enquiries: nextEnquiries,
      collections: nextCollections,
      orders: nextOrders,
      customOrders: nextCustomOrders,
      customers: nextCustomers,
      profiles: nextProfiles,
      reviews: nextReviews,
      mediaAssets: nextMediaAssets,
      homepageSections: nextHomepageSections,
      banners: nextBanners,
      testimonials: nextTestimonials,
      discounts: nextDiscounts,
      settings: nextSettings,
    });
    setWarnings(nextWarnings);
    setSiteSettings(nextSettings);
  }

  useEffect(() => {
    let active = true;

    async function loadAdminCatalog() {
      setLoading(true);
      setError("");
      try {
        await refreshCatalog();
      } catch (loadError) {
        if (active) {
          setError(loadError.message || "Unable to load admin catalog.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAdminCatalog();
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveProduct(product) {
    await saveCatalogProduct(product);
    await refreshCatalog();
  }

  async function handleDuplicateProduct(product) {
    await duplicateCatalogProduct(product);
    await refreshCatalog();
  }

  async function handleDeleteProduct(productId) {
    await deleteCatalogProduct(productId);
    await refreshCatalog();
  }

  async function handleBulkUpdateProducts(productIds, patch) {
    await updateCatalogProducts(productIds, patch);
    await refreshCatalog();
  }

  async function handleAddCategory(name) {
    await addCategory(name);
    await refreshCatalog();
  }

  async function handleDeleteCategory(name) {
    await deleteCategory(name);
    await refreshCatalog();
  }

  async function handleSaveCategory(category) {
    await saveCategoryRecord(category);
    await refreshCatalog();
  }

  async function handleDeleteCategoryRecord(categoryId) {
    await deleteCategoryRecord(categoryId);
    await refreshCatalog();
  }

  async function handleSaveCollection(collection) {
    await saveCollection(collection);
    await refreshCatalog();
  }

  async function handleDeleteCollection(collectionId) {
    await deleteCollection(collectionId);
    await refreshCatalog();
  }

  async function handleSaveBanner(banner) {
    await saveBanner(banner);
    await refreshCatalog();
  }

  async function handleDeleteBanner(bannerId) {
    await deleteBanner(bannerId);
    await refreshCatalog();
  }

  async function handleUpdateOrder(orderId, patch) {
    await updateOrder(orderId, patch);
    await refreshCatalog();
  }

  async function handleUpdateCustomOrder(orderId, patch) {
    await updateCustomOrder(orderId, patch);
    await refreshCatalog();
  }

  async function handleUpdateCustomer(customerId, patch) {
    await updateCustomer(customerId, patch);
    await refreshCatalog();
  }

  async function handleUpdateProfileRole(profileId, patch) {
    await updateProfileRole(profileId, patch);
    await refreshCatalog();
  }

  async function handleUpdateReview(reviewId, patch) {
    await updateReview(reviewId, patch);
    await refreshCatalog();
  }

  async function handleUploadMedia(files, folder) {
    await uploadMediaAssets(files, folder);
    await refreshCatalog();
  }

  async function handleSaveMedia(asset) {
    await saveMediaAsset(asset);
    await refreshCatalog();
  }

  async function handleDeleteMedia(assetId) {
    await deleteMediaAsset(assetId);
    await refreshCatalog();
  }

  async function handleSaveHomepageSection(section) {
    await saveHomepageSection(section);
    await refreshCatalog();
  }

  async function handleSaveTestimonial(testimonial) {
    await saveTestimonial(testimonial);
    await refreshCatalog();
  }

  async function handleDeleteTestimonial(testimonialId) {
    await deleteTestimonial(testimonialId);
    await refreshCatalog();
  }

  async function handleSaveDiscount(discount) {
    await saveDiscount(discount);
    await refreshCatalog();
  }

  async function handleDeleteDiscount(discountId) {
    await deleteDiscount(discountId);
    await refreshCatalog();
  }

  async function handleSaveSettings(nextSettings) {
    const savedSettings = await saveSiteSettings(nextSettings);
    setCms((current) => ({ ...current, settings: savedSettings }));
    setSiteSettings(savedSettings);
    await refreshCatalog();
  }

  async function logout() {
    await signOut();
    onNavigate("/");
  }

  if (loading) {
    return (
      <section className="flex min-h-screen bg-porcelain text-espresso">
        <div className="hidden w-[292px] bg-ink p-5 lg:block">
          <div className="h-8 w-36 animate-pulse rounded-[8px] bg-champagne/30" />
          <div className="mt-8 space-y-3">
            {Array.from({ length: 12 }).map((_, index) => (
              <div key={index} className="h-10 animate-pulse rounded-[8px] bg-white/10" />
            ))}
          </div>
        </div>
        <div className="min-w-0 flex-1 p-4 sm:p-6 xl:p-8">
          <div className="flex min-h-16 items-center justify-between gap-4">
            <div>
              <div className="h-4 w-28 animate-pulse rounded bg-bronze/20" />
              <div className="mt-3 h-9 w-52 animate-pulse rounded bg-espresso/10" />
            </div>
            <div className="h-11 w-32 animate-pulse rounded-[8px] bg-espresso/10" />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-[8px] border border-espresso/10 bg-white" />
            ))}
          </div>
          <div className="mt-6 grid gap-5 xl:grid-cols-2">
            <div className="h-80 animate-pulse rounded-[8px] border border-espresso/10 bg-white" />
            <div className="h-80 animate-pulse rounded-[8px] border border-espresso/10 bg-white" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {error && (
        <section className="bg-boho-radial px-4 pb-0 pt-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <AuthNotice>{error}</AuthNotice>
          </div>
        </section>
      )}

      <AdminDashboard
        cms={cms}
        warnings={warnings}
        analytics={analytics}
        session={session}
        onLogout={logout}
        onSaveProduct={handleSaveProduct}
        onDuplicateProduct={handleDuplicateProduct}
        onDeleteProduct={handleDeleteProduct}
        onBulkUpdateProducts={handleBulkUpdateProducts}
        onUploadImages={uploadProductImages}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onSaveCategory={handleSaveCategory}
        onDeleteCategoryRecord={handleDeleteCategoryRecord}
        onSaveCollection={handleSaveCollection}
        onDeleteCollection={handleDeleteCollection}
        onSaveBanner={handleSaveBanner}
        onDeleteBanner={handleDeleteBanner}
        onUpdateOrder={handleUpdateOrder}
        onUpdateCustomOrder={handleUpdateCustomOrder}
        onUpdateCustomer={handleUpdateCustomer}
        onUpdateProfileRole={handleUpdateProfileRole}
        onUpdateReview={handleUpdateReview}
        onUploadMedia={handleUploadMedia}
        onSaveMedia={handleSaveMedia}
        onDeleteMedia={handleDeleteMedia}
        onSaveHomepageSection={handleSaveHomepageSection}
        onSaveTestimonial={handleSaveTestimonial}
        onDeleteTestimonial={handleDeleteTestimonial}
        onSaveDiscount={handleSaveDiscount}
        onDeleteDiscount={handleDeleteDiscount}
        onSaveSettings={handleSaveSettings}
        onPreviewProduct={setSelectedProduct}
      />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
