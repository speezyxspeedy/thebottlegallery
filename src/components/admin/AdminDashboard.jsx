import {
  Archive,
  BadgePercent,
  BarChart3,
  Bell,
  Boxes,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleDollarSign,
  ClipboardList,
  Copy,
  Download,
  Edit3,
  Eye,
  FileArchive,
  FileText,
  Folder,
  Gift,
  Globe2,
  Home,
  Image as ImageIcon,
  Layers3,
  LayoutDashboard,
  Library,
  Loader2,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Package,
  PackageCheck,
  PackagePlus,
  PanelLeftClose,
  PencilRuler,
  Plus,
  Printer,
  RefreshCcw,
  Reply,
  Save,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Tags,
  Trash2,
  Upload,
  UserCog,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  classNames,
  formatPrice,
  getWhatsAppLink,
  normalizeTags,
  productMatches,
  toSlug,
} from "../../lib/utils";
import BulkCsvUpload from "./BulkCsvUpload";
import ImageDropzone from "./ImageDropzone";

const productStatuses = ["Active", "Draft", "Scheduled", "Sold Out", "Archived"];
const orderStatuses = ["Pending", "Processing", "Completed", "Cancelled"];
const customOrderStatuses = ["Pending", "Assigned", "In Progress", "Replied", "Completed", "Cancelled"];
const reviewStatuses = ["Pending", "Approved", "Rejected"];
const festivalPresets = [
  "Rath Yatra",
  "Diwali",
  "Navratri",
  "Raksha Bandhan",
  "Wedding Gifts",
  "Home Decor",
  "Mandala",
  "Lippan Art",
  "Wall Plates",
  "Wall Frames",
];

const sidebarItems = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "products", label: "Products", icon: Boxes },
  { key: "add-product", label: "Add Product", icon: PackagePlus },
  { key: "categories", label: "Categories", icon: Tags },
  { key: "collections", label: "Collections", icon: Layers3 },
  { key: "orders", label: "Orders", icon: ShoppingBag },
  { key: "custom-orders", label: "Custom Orders", icon: PencilRuler },
  { key: "customers", label: "Customers", icon: Users },
  { key: "reviews", label: "Reviews", icon: Star },
  { key: "media", label: "Media Library", icon: Library },
  { key: "homepage-builder", label: "Homepage Builder", icon: Home },
  { key: "banners", label: "Banner Manager", icon: Megaphone },
  { key: "festival-collections", label: "Festival Collections", icon: Gift },
  { key: "discounts", label: "Discounts", icon: BadgePercent },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "users-roles", label: "Users & Roles", icon: UserCog },
  { key: "logs", label: "Logs", icon: ClipboardList },
  { key: "logout", label: "Logout", icon: LogOut },
];

const blankProduct = {
  name: "",
  category: "",
  slug: "",
  size: "",
  price: "",
  comparePrice: "",
  offerPrice: "",
  shortDescription: "",
  description: "",
  images: [],
  tags: [],
  availability: "Draft",
  featured: false,
  festivalCollection: false,
  bestSeller: false,
  trending: false,
  archived: false,
  scheduledPublishAt: "",
  metaTitle: "",
  metaDescription: "",
  sku: "",
  barcode: "",
  stock: 0,
  lowStockThreshold: 3,
  visibility: "Online Store",
  material: "",
  dimensions: "",
  weight: "",
  colors: [],
  sizes: [],
  collections: [],
  relatedProductIds: [],
  productVideoUrl: "",
  product360Url: "",
};

const blankCategory = {
  name: "",
  slug: "",
  parentId: "",
  description: "",
  bannerUrl: "",
  imageUrl: "",
  metaTitle: "",
  metaDescription: "",
  sortOrder: 0,
  isActive: true,
};

const blankCollection = {
  name: "",
  slug: "",
  type: "Custom Collection",
  description: "",
  bannerUrl: "",
  imageUrl: "",
  metaTitle: "",
  metaDescription: "",
  sortOrder: 0,
  isActive: true,
};

const blankBanner = {
  title: "",
  subtitle: "",
  imageUrl: "",
  buttonLabel: "",
  buttonUrl: "",
  placement: "homepage",
  isActive: true,
  startsAt: "",
  endsAt: "",
  sortOrder: 0,
};

const blankDiscount = {
  code: "",
  title: "",
  discountType: "percentage",
  value: 0,
  startsAt: "",
  endsAt: "",
  isActive: true,
};

const blankTestimonial = {
  customerName: "",
  quote: "",
  rating: 5,
  imageUrl: "",
  isFeatured: true,
  sortOrder: 0,
};

function listValue(value) {
  return Array.isArray(value) ? value.join(", ") : String(value || "");
}

function toList(value) {
  return normalizeTags(String(value || "").replace(/\n/g, ","));
}

function shortDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function dayKey(date) {
  return new Intl.DateTimeFormat("en-CA").format(date);
}

function exportCsv(filename, rows) {
  const cleanRows = rows || [];
  if (!cleanRows.length) return;
  const headers = Object.keys(cleanRows[0]);
  const csv = [
    headers.join(","),
    ...cleanRows.map((row) =>
      headers
        .map((header) => `"${String(row[header] ?? "").replace(/"/g, '""')}"`)
        .join(","),
    ),
  ].join("\n");
  downloadBlob(filename, csv, "text/csv");
}

function downloadJson(filename, data) {
  downloadBlob(filename, JSON.stringify(data, null, 2), "application/json");
}

function downloadBlob(filename, body, type) {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getGraphRows(products, orders) {
  const today = new Date();
  const weeklyProducts = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = dayKey(date);
    return {
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      value: products.filter((product) => dayKey(new Date(product.createdAt || Date.now())) === key).length,
    };
  });

  const monthlyOrders = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1);
    const month = date.getMonth();
    const year = date.getFullYear();
    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      value: orders.filter((order) => {
        const created = new Date(order.createdAt || Date.now());
        return created.getMonth() === month && created.getFullYear() === year;
      }).length,
    };
  });

  const categoryCounts = products.reduce((acc, product) => {
    const key = product.category || "Uncategorized";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const topCategories = Object.entries(categoryCounts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const mostViewed = products
    .map((product) => ({ label: product.name, value: Number(product.viewCount || 0) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  return { weeklyProducts, monthlyOrders, topCategories, mostViewed };
}

export default function AdminDashboard({
  cms = {},
  warnings = [],
  analytics,
  session,
  onLogout,
  onSaveProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onBulkUpdateProducts,
  onUploadImages,
  onAddCategory,
  onDeleteCategory,
  onSaveCategory,
  onDeleteCategoryRecord,
  onSaveCollection,
  onDeleteCollection,
  onSaveBanner,
  onDeleteBanner,
  onUpdateOrder,
  onUpdateCustomOrder,
  onUpdateCustomer,
  onUpdateProfileRole,
  onUpdateReview,
  onUploadMedia,
  onSaveMedia,
  onDeleteMedia,
  onSaveHomepageSection,
  onSaveTestimonial,
  onDeleteTestimonial,
  onSaveDiscount,
  onDeleteDiscount,
  onSaveSettings,
  onPreviewProduct,
}) {
  const products = cms.products || [];
  const categoryRecords = cms.categoryRecords || [];
  const categoryNames = (categoryRecords.length ? categoryRecords.map((item) => item.name) : cms.categories) || [];
  const collections = cms.collections || [];
  const orders = cms.orders || [];
  const customOrders = cms.customOrders || [];
  const customers = cms.customers || [];
  const reviews = cms.reviews || [];
  const mediaAssets = cms.mediaAssets || [];
  const homepageSections = cms.homepageSections || [];
  const banners = cms.banners || [];
  const testimonials = cms.testimonials || [];
  const discounts = cms.discounts || [];
  const enquiries = cms.enquiries || [];
  const profiles = cms.profiles || [];
  const settings = cms.settings || {};

  const [activePanel, setActivePanel] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productPage, setProductPage] = useState(1);
  const [productQuery, setProductQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortKey, setSortKey] = useState("newest");
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    function onKeyDown(event) {
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (modifier && event.key.toLowerCase() === "n") {
        event.preventDefault();
        setEditingProduct(null);
        setActivePanel("product-editor");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setProductPage(1);
  }, [productQuery, categoryFilter, statusFilter, sortKey]);

  const graphs = useMemo(() => getGraphRows(products, orders), [products, orders]);

  const lowStockProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          Number(product.stock || 0) > 0 &&
          Number(product.stock || 0) <= Number(product.lowStockThreshold || 3),
      ),
    [products],
  );

  const notifications = useMemo(
    () =>
      [
        ...orders
          .filter((order) => order.status === "Pending")
          .slice(0, 4)
          .map((order) => ({
            title: `Pending order ${order.orderNumber}`,
            meta: `${order.customerName} | ${formatPrice(order.totalAmount)}`,
            panel: "orders",
          })),
        ...customOrders
          .filter((order) => order.status === "Pending")
          .slice(0, 4)
          .map((order) => ({
            title: `Custom order from ${order.customerName}`,
            meta: order.budget || "Budget not added",
            panel: "custom-orders",
          })),
        ...reviews
          .filter((review) => review.status === "Pending")
          .slice(0, 3)
          .map((review) => ({
            title: `Review waiting from ${review.customerName}`,
            meta: `${review.rating}/5 stars`,
            panel: "reviews",
          })),
        ...lowStockProducts.slice(0, 4).map((product) => ({
          title: `Low stock: ${product.name}`,
          meta: `${product.stock} left`,
          panel: "products",
        })),
      ].slice(0, 10),
    [orders, customOrders, reviews, lowStockProducts],
  );

  const filteredProducts = useMemo(() => {
    const query = [productQuery, globalSearch].filter(Boolean).join(" ");
    return [...products]
      .filter((product) => {
        const categoryMatch =
          categoryFilter === "All" || product.category === categoryFilter;
        const statusMatch =
          statusFilter === "All" || product.availability === statusFilter;
        return categoryMatch && statusMatch && productMatches(product, query);
      })
      .sort((a, b) => {
        if (sortKey === "name") return a.name.localeCompare(b.name);
        if (sortKey === "price-high") return Number(b.price || 0) - Number(a.price || 0);
        if (sortKey === "price-low") return Number(a.price || 0) - Number(b.price || 0);
        if (sortKey === "stock") return Number(a.stock || 0) - Number(b.stock || 0);
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [products, productQuery, globalSearch, categoryFilter, statusFilter, sortKey]);

  const pageSize = 8;
  const productPageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const visibleProducts = filteredProducts.slice(
    (productPage - 1) * pageSize,
    productPage * pageSize,
  );

  async function runAction(action, successMessage) {
    setBusy(true);
    setActionError("");
    try {
      await action();
      if (successMessage) {
        setToast({ type: "success", message: successMessage });
      }
    } catch (error) {
      const message = error.message || "Action failed.";
      setActionError(message);
      setToast({ type: "error", message });
      throw error;
    } finally {
      setBusy(false);
    }
  }

  function openPanel(key) {
    if (key === "logout") {
      onLogout();
      return;
    }
    if (key === "add-product") {
      editProduct(null);
      setSidebarOpen(false);
      return;
    }
    setActivePanel(key);
    setSidebarOpen(false);
  }

  function editProduct(product = null) {
    setEditingProduct(product);
    setActivePanel("product-editor");
  }

  function requestDeleteProduct(product) {
    setConfirm({
      title: "Delete product?",
      body: `${product.name} will be removed from Supabase.`,
      actionLabel: "Delete",
      tone: "danger",
      onConfirm: async () => {
        await runAction(async () => {
          await onDeleteProduct(product.id);
          setSelectedIds((current) => current.filter((id) => id !== product.id));
        }, "Product deleted.");
        setToast({
          type: "success",
          message: "Product deleted.",
          actionLabel: "Undo",
          onAction: () =>
            runAction(() => onSaveProduct(product), "Product restored."),
        });
      },
    });
  }

  function requestBulkDelete() {
    if (!selectedIds.length) return;
    setConfirm({
      title: "Bulk delete products?",
      body: `${selectedIds.length} selected products will be removed.`,
      actionLabel: "Delete selected",
      tone: "danger",
      onConfirm: async () => {
        await runAction(async () => {
          for (const productId of selectedIds) {
            await onDeleteProduct(productId);
          }
          setSelectedIds([]);
        }, "Selected products deleted.");
      },
    });
  }

  async function bulkPatchProducts(patch, message) {
    if (!selectedIds.length) return;
    await runAction(async () => {
      await onBulkUpdateProducts(selectedIds, patch);
      setSelectedIds([]);
    }, message);
  }

  function toggleSelected(productId) {
    setSelectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }

  const title = sidebarItems.find((item) => item.key === activePanel)?.label || "Product Editor";

  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center bg-porcelain px-4 text-center">
        <div className="rounded-[8px] border border-espresso/10 bg-white p-8 shadow-premium">
          <p className="section-kicker">Admin Panel</p>
          <h1 className="mt-3 font-display text-4xl text-ink">Sign in required.</h1>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-porcelain text-espresso">
      <div className="flex min-h-screen">
        {sidebarOpen && (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-ink/55 lg:hidden"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={classNames(
            "fixed inset-y-0 left-0 z-50 flex w-[292px] flex-col border-r border-white/10 bg-ink text-porcelain shadow-premium transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
            <div className="min-w-0">
              <p className="font-display text-2xl text-champagne">TBG Admin</p>
              <p className="truncate text-xs font-semibold text-porcelain/55">
                {session.user?.email || "admin"}
              </p>
            </div>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-[8px] border border-white/10 text-porcelain/70 hover:bg-white/10 hover:text-white lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            {sidebarItems.map((item) => (
              <SidebarLink
                key={item.key}
                item={item}
                active={
                  activePanel === item.key ||
                  (item.key === "add-product" && activePanel === "product-editor" && !editingProduct)
                }
                onClick={() => openPanel(item.key)}
              />
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-espresso/10 bg-porcelain/92 backdrop-blur-xl">
            <div className="flex min-h-20 items-center gap-3 px-4 sm:px-6 xl:px-8">
              <button
                type="button"
                className="grid h-11 w-11 place-items-center rounded-[8px] border border-espresso/10 bg-white text-ink lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-bronze">
                  <span>Admin</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span className="truncate">{title}</span>
                </div>
                <h1 className="mt-1 truncate font-display text-3xl leading-tight text-ink sm:text-4xl">
                  {title}
                </h1>
              </div>

              <label className="hidden min-h-11 min-w-[280px] items-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-3 text-sm shadow-sm xl:flex">
                <Search className="h-4 w-4 text-bronze" />
                <input
                  value={globalSearch}
                  onChange={(event) => setGlobalSearch(event.target.value)}
                  className="w-full bg-transparent font-semibold outline-none"
                  placeholder="Global search"
                />
              </label>

              <button
                type="button"
                className="hidden min-h-11 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-4 text-sm font-bold text-ink shadow-sm hover:border-champagne md:inline-flex"
                onClick={() => setCommandOpen(true)}
              >
                <PanelLeftClose className="h-4 w-4" />
                Command
              </button>

              <div className="relative">
                <button
                  type="button"
                  className="relative grid h-11 w-11 place-items-center rounded-[8px] border border-espresso/10 bg-white text-ink shadow-sm hover:border-champagne"
                  onClick={() => {
                    setNotificationsOpen((value) => !value);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {notifications.length > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-bronze px-1 text-[10px] font-bold text-white">
                      {notifications.length}
                    </span>
                  )}
                </button>
                {notificationsOpen && (
                  <div className="absolute right-0 top-[3.25rem] z-40 w-[320px] overflow-hidden rounded-[8px] border border-espresso/10 bg-white shadow-premium">
                    <div className="border-b border-espresso/10 px-4 py-3">
                      <p className="font-display text-xl text-ink">Notifications</p>
                    </div>
                    <div className="max-h-80 overflow-y-auto p-2">
                      {notifications.map((item, index) => (
                        <button
                          key={`${item.title}-${index}`}
                          type="button"
                          className="w-full rounded-[8px] px-3 py-3 text-left hover:bg-porcelain"
                          onClick={() => {
                            setNotificationsOpen(false);
                            openPanel(item.panel);
                          }}
                        >
                          <span className="block text-sm font-bold text-ink">{item.title}</span>
                          <span className="mt-1 block truncate text-xs font-semibold text-espresso/58">
                            {item.meta}
                          </span>
                        </button>
                      ))}
                      {!notifications.length && (
                        <p className="px-3 py-8 text-center text-sm font-semibold text-espresso/55">
                          No new notifications.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-3 text-sm font-bold text-ink shadow-sm hover:border-champagne"
                  onClick={() => {
                    setProfileOpen((value) => !value);
                    setNotificationsOpen(false);
                  }}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-[8px] bg-ink text-xs text-champagne">
                    {(session.user?.email || "A").slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[140px] truncate lg:inline">
                    {session.user?.email || "Admin"}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 lg:block" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-[3.25rem] z-40 w-[280px] rounded-[8px] border border-espresso/10 bg-white p-3 shadow-premium">
                    <p className="px-2 text-xs font-bold uppercase tracking-[0.12em] text-bronze">
                      Admin Profile
                    </p>
                    <p className="mt-2 truncate px-2 text-sm font-bold text-ink">
                      {session.user?.email || "Admin"}
                    </p>
                    <div className="mt-3 grid gap-2">
                      <button
                        type="button"
                        className="admin-btn justify-start"
                        onClick={() => {
                          setProfileOpen(false);
                          setActivePanel("users-roles");
                        }}
                      >
                        <UserCog className="h-4 w-4" />
                        Users & Roles
                      </button>
                      <button
                        type="button"
                        className="admin-btn-danger justify-start"
                        onClick={onLogout}
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="inline-flex min-h-11 items-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-bold text-porcelain shadow-sm hover:bg-bronze"
                onClick={() => editProduct(null)}
              >
                <PackagePlus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Product</span>
              </button>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 xl:px-8">
            {actionError && (
              <div className="mb-4 rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {actionError}
              </div>
            )}

            {warnings.length > 0 && (
              <div className="mb-4 rounded-[8px] border border-champagne/45 bg-champagne/15 px-4 py-3 text-sm font-semibold text-bronze">
                {warnings.slice(0, 3).join(" | ")}
              </div>
            )}

            {activePanel === "dashboard" && (
              <DashboardPanel
                analytics={analytics}
                products={products}
                orders={orders}
                customOrders={customOrders}
                customers={customers}
                enquiries={enquiries}
                graphs={graphs}
                lowStockProducts={lowStockProducts}
                onOpenPanel={openPanel}
              />
            )}

            {activePanel === "products" && (
              <ProductsPanel
                products={visibleProducts}
                allProducts={filteredProducts}
                selectedIds={selectedIds}
                productPage={productPage}
                productPageCount={productPageCount}
                productQuery={productQuery}
                categoryFilter={categoryFilter}
                statusFilter={statusFilter}
                sortKey={sortKey}
                categories={categoryNames}
                busy={busy}
                onProductQuery={setProductQuery}
                onCategoryFilter={setCategoryFilter}
                onStatusFilter={setStatusFilter}
                onSortKey={setSortKey}
                onToggleSelected={toggleSelected}
                onSelectPage={() =>
                  setSelectedIds((current) => [
                    ...new Set([...current, ...visibleProducts.map((item) => item.id)]),
                  ])
                }
                onClearSelected={() => setSelectedIds([])}
                onPage={setProductPage}
                onEdit={editProduct}
                onPreview={onPreviewProduct}
                onDuplicate={(product) =>
                  runAction(() => onDuplicateProduct(product), "Product duplicated as draft.")
                }
                onArchive={(product) =>
                  runAction(
                    () => onBulkUpdateProducts([product.id], { availability: "Archived", archived: true }),
                    "Product archived.",
                  )
                }
                onDelete={requestDeleteProduct}
                onBulkPublish={() => bulkPatchProducts({ availability: "Active", archived: false }, "Products published.")}
                onBulkDraft={() => bulkPatchProducts({ availability: "Draft", archived: false }, "Products moved to draft.")}
                onBulkArchive={() => bulkPatchProducts({ availability: "Archived", archived: true }, "Products archived.")}
                onBulkDelete={requestBulkDelete}
                onImport={(rows) =>
                  runAction(async () => {
                    for (const row of rows) {
                      await onSaveProduct(row);
                    }
                  }, `${rows.length} products imported.`)
                }
              />
            )}

            {activePanel === "product-editor" && (
              <ProductEditor
                product={editingProduct}
                products={products}
                categories={categoryNames}
                collections={collections}
                busy={busy}
                onUploadImages={onUploadImages}
                onPreview={onPreviewProduct}
                onCancel={() => setActivePanel("products")}
                onSave={(product) =>
                  runAction(async () => {
                    await onSaveProduct(product);
                    setEditingProduct(null);
                    setActivePanel("products");
                  }, "Product saved.")
                }
              />
            )}

            {activePanel === "categories" && (
              <CategoriesPanel
                categories={categoryRecords}
                busy={busy}
                onSave={(category) => runAction(() => onSaveCategory(category), "Category saved.")}
                onDelete={(category) =>
                  setConfirm({
                    title: "Delete category?",
                    body: `${category.name} will be removed.`,
                    actionLabel: "Delete",
                    tone: "danger",
                    onConfirm: () =>
                      runAction(
                        () =>
                          category.id
                            ? onDeleteCategoryRecord(category.id)
                            : onDeleteCategory(category.name),
                        "Category deleted.",
                      ),
                  })
                }
                onQuickAdd={(name) => runAction(() => onAddCategory(name), "Category added.")}
              />
            )}

            {activePanel === "collections" && (
              <CollectionsPanel
                collections={collections}
                products={products}
                busy={busy}
                onSave={(collection) => runAction(() => onSaveCollection(collection), "Collection saved.")}
                onDelete={(collection) =>
                  setConfirm({
                    title: "Delete collection?",
                    body: `${collection.name} will be removed.`,
                    actionLabel: "Delete",
                    tone: "danger",
                    onConfirm: () =>
                      runAction(() => onDeleteCollection(collection.id), "Collection deleted."),
                  })
                }
              />
            )}

            {activePanel === "festival-collections" && (
              <FestivalCollectionsPanel
                collections={collections}
                busy={busy}
                onSave={(collection) => runAction(() => onSaveCollection(collection), "Festival collection saved.")}
              />
            )}

            {activePanel === "orders" && (
              <OrdersPanel
                orders={orders}
                busy={busy}
                onUpdate={(orderId, patch) => runAction(() => onUpdateOrder(orderId, patch), "Order updated.")}
              />
            )}

            {activePanel === "custom-orders" && (
              <CustomOrdersPanel
                customOrders={customOrders}
                busy={busy}
                onUpdate={(orderId, patch) =>
                  runAction(() => onUpdateCustomOrder(orderId, patch), "Custom order updated.")
                }
              />
            )}

            {activePanel === "customers" && (
              <CustomersPanel
                customers={customers}
                orders={orders}
                busy={busy}
                onUpdate={(customerId, patch) => runAction(() => onUpdateCustomer(customerId, patch), "Customer updated.")}
              />
            )}

            {activePanel === "reviews" && (
              <ReviewsPanel
                reviews={reviews}
                products={products}
                busy={busy}
                onUpdate={(reviewId, patch) => runAction(() => onUpdateReview(reviewId, patch), "Review updated.")}
              />
            )}

            {activePanel === "media" && (
              <MediaPanel
                mediaAssets={mediaAssets}
                busy={busy}
                onUpload={(files, folder) => runAction(() => onUploadMedia(files, folder), "Media uploaded.")}
                onSave={(asset) => runAction(() => onSaveMedia(asset), "Media updated.")}
                onDelete={(asset) =>
                  setConfirm({
                    title: "Delete media item?",
                    body: `${asset.name} will be removed from the media library.`,
                    actionLabel: "Delete",
                    tone: "danger",
                    onConfirm: () => runAction(() => onDeleteMedia(asset.id), "Media deleted."),
                  })
                }
                onCopy={(url) =>
                  navigator.clipboard
                    .writeText(url)
                    .then(() => setToast({ type: "success", message: "URL copied." }))
                    .catch((error) => setToast({ type: "error", message: error.message }))
                }
              />
            )}

            {activePanel === "discounts" && (
              <DiscountsPanel
                discounts={discounts}
                busy={busy}
                onSave={(discount) => runAction(() => onSaveDiscount(discount), "Discount saved.")}
                onDelete={(discount) =>
                  setConfirm({
                    title: "Delete discount?",
                    body: `${discount.code} will be removed.`,
                    actionLabel: "Delete",
                    tone: "danger",
                    onConfirm: () => runAction(() => onDeleteDiscount(discount.id), "Discount deleted."),
                  })
                }
              />
            )}

            {activePanel === "analytics" && (
              <AnalyticsPanel
                analytics={analytics}
                graphs={graphs}
                products={products}
                orders={orders}
                customers={customers}
              />
            )}

            {activePanel === "marketing" && (
              <MarketingPanel
                settings={settings}
                busy={busy}
                discounts={discounts}
                onSave={(nextSettings) => runAction(() => onSaveSettings(nextSettings), "Marketing settings saved.")}
                onOpenDiscounts={() => openPanel("discounts")}
              />
            )}

            {activePanel === "website-content" && (
              <WebsiteContentPanel
                settings={settings}
                homepageSections={homepageSections}
                busy={busy}
                onSaveSettings={(nextSettings) => runAction(() => onSaveSettings(nextSettings), "Website content saved.")}
                onSaveSection={(section) => runAction(() => onSaveHomepageSection(section), "Section saved.")}
              />
            )}

            {activePanel === "homepage-builder" && (
              <HomepageBuilderPanel
                sections={homepageSections}
                settings={settings}
                busy={busy}
                onSaveSection={(section) => runAction(() => onSaveHomepageSection(section), "Homepage section saved.")}
                onSaveSettings={(nextSettings) => runAction(() => onSaveSettings(nextSettings), "Hero content saved.")}
              />
            )}

            {activePanel === "banners" && (
              <BannerManagerPanel
                banners={banners}
                busy={busy}
                onSave={(banner) => runAction(() => onSaveBanner(banner), "Banner saved.")}
                onDelete={(banner) =>
                  setConfirm({
                    title: "Delete banner?",
                    body: `${banner.title} will be removed from the website banner manager.`,
                    actionLabel: "Delete",
                    tone: "danger",
                    onConfirm: () => runAction(() => onDeleteBanner(banner.id), "Banner deleted."),
                  })
                }
              />
            )}

            {activePanel === "testimonials" && (
              <TestimonialsPanel
                testimonials={testimonials}
                busy={busy}
                onSave={(testimonial) => runAction(() => onSaveTestimonial(testimonial), "Testimonial saved.")}
                onDelete={(testimonial) =>
                  setConfirm({
                    title: "Delete testimonial?",
                    body: `${testimonial.customerName} will be removed.`,
                    actionLabel: "Delete",
                    tone: "danger",
                    onConfirm: () => runAction(() => onDeleteTestimonial(testimonial.id), "Testimonial deleted."),
                  })
                }
              />
            )}

            {activePanel === "settings" && (
              <SettingsPanel
                settings={settings}
                busy={busy}
                onSave={(nextSettings) => runAction(() => onSaveSettings(nextSettings), "Settings saved.")}
              />
            )}

            {activePanel === "users-roles" && (
              <UsersRolesPanel
                profiles={profiles}
                session={session}
                busy={busy}
                onUpdateRole={(id, patch) => runAction(() => onUpdateProfileRole(id, patch), "User role updated.")}
              />
            )}

            {activePanel === "backup" && (
              <BackupPanel
                cms={cms}
                onExport={() => downloadJson(`tbg-backup-${dayKey(new Date())}.json`, cms)}
              />
            )}

            {activePanel === "logs" && (
              <LogsPanel warnings={warnings} products={products} orders={orders} customOrders={customOrders} />
            )}

            {activePanel === "profile" && (
              <ProfilePanel session={session} onLogout={onLogout} />
            )}
          </main>
        </div>
      </div>

      {busy && (
        <div className="fixed bottom-5 left-1/2 z-[70] inline-flex -translate-x-1/2 items-center gap-2 rounded-[8px] bg-ink px-4 py-3 text-sm font-bold text-porcelain shadow-premium">
          <Loader2 className="h-4 w-4 animate-spin text-champagne" />
          Saving
        </div>
      )}

      {toast && (
        <Toast toast={toast} onClose={() => setToast(null)} />
      )}

      {confirm && (
        <ConfirmDialog
          confirm={confirm}
          busy={busy}
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await confirm.onConfirm();
            setConfirm(null);
          }}
        />
      )}

      {commandOpen && (
        <CommandPalette
          items={sidebarItems}
          onClose={() => setCommandOpen(false)}
          onChoose={(key) => {
            setCommandOpen(false);
            openPanel(key);
          }}
          onAddProduct={() => {
            setCommandOpen(false);
            editProduct(null);
          }}
        />
      )}
    </div>
  );
}

function SidebarLink({ item, active, onClick }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={classNames(
        "mb-1 flex min-h-11 w-full items-center gap-3 rounded-[8px] px-3 text-left text-sm font-semibold transition",
        active
          ? "bg-champagne text-ink"
          : "text-porcelain/72 hover:bg-white/10 hover:text-white",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </button>
  );
}

function DashboardPanel({
  analytics,
  products,
  orders,
  customOrders,
  customers,
  enquiries,
  graphs,
  lowStockProducts,
  onOpenPanel,
}) {
  const cards = [
    { label: "Total Products", value: analytics.total, icon: Boxes, panel: "products" },
    { label: "Active Products", value: analytics.available, icon: PackageCheck, panel: "products" },
    { label: "Draft Products", value: analytics.draft, icon: FileText, panel: "products" },
    { label: "Sold Out Products", value: analytics.soldOut, icon: Archive, panel: "products" },
    { label: "Categories", value: analytics.categories, icon: Tags, panel: "categories" },
    { label: "Total Orders", value: analytics.orders, icon: ShoppingBag, panel: "orders" },
    { label: "Custom Orders", value: analytics.customOrders, icon: PencilRuler, panel: "custom-orders" },
    { label: "Total Customers", value: analytics.customers, icon: Users, panel: "customers" },
    { label: "Pending Enquiries", value: analytics.pendingEnquiries, icon: Bell, panel: "custom-orders" },
    { label: "Revenue (future)", value: formatPrice(analytics.revenue || 0), icon: CircleDollarSign, panel: "analytics" },
    { label: "Visitors (future)", value: "-", icon: Globe2, panel: "analytics" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onOpenPanel(card.panel)}
            className="rounded-[8px] border border-espresso/10 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-champagne hover:shadow-premium"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-[8px] bg-ink text-champagne">
                <card.icon className="h-5 w-5" />
              </span>
              <span className="font-display text-3xl text-ink">{card.value}</span>
            </div>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-bronze">
              {card.label}
            </p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <MiniBarChart title="Weekly Products" rows={graphs.weeklyProducts} icon={Package} />
        <MiniBarChart title="Monthly Orders" rows={graphs.monthlyOrders} icon={ShoppingBag} />
        <MiniBarChart title="Top Categories" rows={graphs.topCategories} icon={Tags} />
        <MiniBarChart title="Most Viewed Products" rows={graphs.mostViewed} icon={Eye} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <DataCard title="Recent Orders" actionLabel="Open Orders" onAction={() => onOpenPanel("orders")}>
          <CompactRows
            rows={orders.slice(0, 5).map((order) => ({
              title: order.orderNumber,
              meta: `${order.customerName} | ${shortDate(order.createdAt)}`,
              value: formatPrice(order.totalAmount),
            }))}
            empty="No orders yet."
          />
        </DataCard>

        <DataCard title="Inventory Alerts" actionLabel="Open Products" onAction={() => onOpenPanel("products")}>
          <CompactRows
            rows={[
              ...lowStockProducts.map((product) => ({
                title: product.name,
                meta: `${product.category} | SKU ${product.sku || "-"}`,
                value: `${product.stock} left`,
              })),
              ...products
                .filter((product) => product.availability === "Sold Out")
                .slice(0, 4)
                .map((product) => ({
                  title: product.name,
                  meta: product.category,
                  value: "Sold out",
                })),
            ].slice(0, 6)}
            empty="No low-stock or sold-out products."
          />
        </DataCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <DataCard title="Custom Orders">
          <CompactRows
            rows={customOrders.slice(0, 5).map((order) => ({
              title: order.customerName,
              meta: order.requirements,
              value: order.status,
            }))}
            empty="No custom orders yet."
          />
        </DataCard>
        <DataCard title="Customers">
          <CompactRows
            rows={customers.slice(0, 5).map((customer) => ({
              title: customer.fullName,
              meta: customer.email,
              value: customer.banned ? "Banned" : "Active",
            }))}
            empty="No customers yet."
          />
        </DataCard>
        <DataCard title="Enquiries">
          <CompactRows
            rows={enquiries.slice(0, 5).map((enquiry) => ({
              title: enquiry.productName,
              meta: enquiry.message,
              value: shortDate(enquiry.timestamp),
            }))}
            empty="No enquiries yet."
          />
        </DataCard>
      </div>
    </div>
  );
}

function ProductsPanel({
  products,
  allProducts,
  selectedIds,
  productPage,
  productPageCount,
  productQuery,
  categoryFilter,
  statusFilter,
  sortKey,
  categories,
  busy,
  onProductQuery,
  onCategoryFilter,
  onStatusFilter,
  onSortKey,
  onToggleSelected,
  onSelectPage,
  onClearSelected,
  onPage,
  onEdit,
  onPreview,
  onDuplicate,
  onArchive,
  onDelete,
  onBulkPublish,
  onBulkDraft,
  onBulkArchive,
  onBulkDelete,
  onImport,
}) {
  return (
    <div className="space-y-5">
      <ToolbarCard>
        <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-3 text-sm">
          <Search className="h-4 w-4 text-bronze" />
          <input
            value={productQuery}
            onChange={(event) => onProductQuery(event.target.value)}
            className="w-full bg-transparent font-semibold outline-none"
            placeholder="Search products"
          />
        </label>
        <Select value={categoryFilter} onChange={onCategoryFilter}>
          <option>All</option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </Select>
        <Select value={statusFilter} onChange={onStatusFilter}>
          <option value="All">All Status</option>
          {productStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </Select>
        <Select value={sortKey} onChange={onSortKey}>
          <option value="newest">Newest</option>
          <option value="name">Name</option>
          <option value="price-high">Price high</option>
          <option value="price-low">Price low</option>
          <option value="stock">Low stock</option>
        </Select>
      </ToolbarCard>

      <ToolbarCard>
        <button type="button" className="admin-btn" onClick={onSelectPage}>
          <Check className="h-4 w-4" />
          Select Page
        </button>
        <button type="button" className="admin-btn" onClick={onClearSelected}>
          <X className="h-4 w-4" />
          Clear
        </button>
        <button type="button" className="admin-btn" disabled={!selectedIds.length || busy} onClick={onBulkPublish}>
          Publish
        </button>
        <button type="button" className="admin-btn" disabled={!selectedIds.length || busy} onClick={onBulkDraft}>
          Draft
        </button>
        <button type="button" className="admin-btn" disabled={!selectedIds.length || busy} onClick={onBulkArchive}>
          Archive
        </button>
        <button type="button" className="admin-btn-danger" disabled={!selectedIds.length || busy} onClick={onBulkDelete}>
          Bulk Delete
        </button>
        <span className="ml-auto text-sm font-semibold text-espresso/60">
          {selectedIds.length} selected | {allProducts.length} results
        </span>
      </ToolbarCard>

      <div className="overflow-hidden rounded-[8px] border border-espresso/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[1060px] w-full text-left text-sm">
            <thead className="bg-ink text-porcelain">
              <tr>
                <th className="w-12 px-4 py-4"></th>
                <th className="px-4 py-4 font-bold">Product</th>
                <th className="px-4 py-4 font-bold">Inventory</th>
                <th className="px-4 py-4 font-bold">Price</th>
                <th className="px-4 py-4 font-bold">Status</th>
                <th className="px-4 py-4 font-bold">Flags</th>
                <th className="px-4 py-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-espresso/10 hover:bg-porcelain/65">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-ink"
                      checked={selectedIds.includes(product.id)}
                      onChange={() => onToggleSelected(product.id)}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images?.[0] || "/assets/hero-bottle-gallery.png"}
                        alt={product.name}
                        className="h-16 w-16 rounded-[8px] object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-xl text-ink">{product.name}</p>
                        <p className="truncate text-xs font-semibold uppercase tracking-[0.1em] text-bronze">
                          {product.category} | {product.sku || "No SKU"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-bold text-ink">{Number(product.stock || 0)}</p>
                    <p className="text-xs text-espresso/58">Low at {product.lowStockThreshold || 3}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-bold text-ink">{formatPrice(product.offerPrice || product.price)}</p>
                    {Number(product.comparePrice || 0) > 0 && (
                      <p className="text-xs text-espresso/45 line-through">{formatPrice(product.comparePrice)}</p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <StatusPill status={product.availability} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {product.featured && <SmallPill>Featured</SmallPill>}
                      {product.festivalCollection && <SmallPill>Festival</SmallPill>}
                      {product.bestSeller && <SmallPill>Best Seller</SmallPill>}
                      {product.trending && <SmallPill>Trending</SmallPill>}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-1">
                      <IconButton title="Preview" onClick={() => onPreview(product)} icon={Eye} />
                      <IconButton title="Edit" onClick={() => onEdit(product)} icon={Edit3} />
                      <IconButton title="Duplicate" onClick={() => onDuplicate(product)} icon={Copy} />
                      <IconButton title="Archive" onClick={() => onArchive(product)} icon={Archive} />
                      <IconButton title="Delete" onClick={() => onDelete(product)} icon={Trash2} danger />
                    </div>
                  </td>
                </tr>
              ))}
              {!products.length && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm font-semibold text-espresso/55">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-espresso/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-espresso/60">
            Page {productPage} of {productPageCount}
          </p>
          <div className="flex gap-2">
            <button type="button" className="admin-btn" disabled={productPage <= 1} onClick={() => onPage(productPage - 1)}>
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button type="button" className="admin-btn" disabled={productPage >= productPageCount} onClick={() => onPage(productPage + 1)}>
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <BulkCsvUpload
        busy={busy}
        categories={categories}
        onImport={onImport}
      />
    </div>
  );
}

function ProductEditor({
  product,
  products,
  categories,
  collections,
  busy,
  onUploadImages,
  onPreview,
  onCancel,
  onSave,
}) {
  const [form, setForm] = useState(() => ({
    ...blankProduct,
    category: categories[0] || "",
    ...product,
  }));
  const [files, setFiles] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({ ...blankProduct, category: categories[0] || "", ...product });
    setFiles([]);
    setNewImageUrl("");
    setError("");
  }, [product, categories]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function moveImage(index, direction) {
    setForm((current) => {
      const images = [...(current.images || [])];
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= images.length) return current;
      [images[index], images[nextIndex]] = [images[nextIndex], images[index]];
      return { ...current, images };
    });
  }

  function removeImage(index) {
    setForm((current) => ({
      ...current,
      images: (current.images || []).filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  function addImageUrl() {
    const clean = newImageUrl.trim();
    if (!clean) return;
    update("images", [...(form.images || []), clean]);
    setNewImageUrl("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!form.category.trim()) {
      setError("Product category is required.");
      return;
    }

    if (form.availability === "Scheduled" && !form.scheduledPublishAt) {
      setError("Scheduled publish date is required.");
      return;
    }

    const uploadedImages = await onUploadImages(files);
    await onSave({
      ...form,
      slug: form.slug || toSlug(form.name),
      price: Number(form.price || 0),
      comparePrice: Number(form.comparePrice || 0),
      offerPrice: Number(form.offerPrice || 0),
      stock: Number(form.stock || 0),
      lowStockThreshold: Number(form.lowStockThreshold || 3),
      tags: toList(listValue(form.tags)),
      colors: toList(listValue(form.colors)),
      sizes: toList(listValue(form.sizes)),
      collections: toList(listValue(form.collections)),
      relatedProductIds: toList(listValue(form.relatedProductIds)),
      images: [...(form.images || []), ...uploadedImages],
      archived: form.availability === "Archived" || Boolean(form.archived),
    });
  }

  const previewProduct = {
    ...blankProduct,
    ...form,
    id: form.id || "preview",
    images: form.images?.length ? form.images : ["/assets/hero-bottle-gallery.png"],
  };

  return (
    <form onSubmit={submit} className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        {error && (
          <div className="rounded-[8px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <AdminSection title="Product Details" icon={PackagePlus}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Product Name">
              <input className="form-input" value={form.name} onChange={(event) => update("name", event.target.value)} required />
            </Field>
            <Field label="Slug">
              <input className="form-input" value={form.slug} onChange={(event) => update("slug", event.target.value)} placeholder={toSlug(form.name)} />
            </Field>
            <Field label="Category">
              <select className="form-input" value={form.category} onChange={(event) => update("category", event.target.value)}>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </Field>
            <Field label="Visibility">
              <select className="form-input" value={form.visibility} onChange={(event) => update("visibility", event.target.value)}>
                <option>Online Store</option>
                <option>Hidden</option>
                <option>Members Only</option>
              </select>
            </Field>
          </div>
          <Field label="Short Description" className="mt-4">
            <textarea className="form-input min-h-24 py-3" value={form.shortDescription} onChange={(event) => update("shortDescription", event.target.value)} />
          </Field>
          <Field label="Full Description" className="mt-4">
            <textarea className="form-input min-h-36 py-3" value={form.description} onChange={(event) => update("description", event.target.value)} />
          </Field>
        </AdminSection>

        <AdminSection title="Media" icon={ImageIcon}>
          <ImageDropzone files={files} onFilesChange={setFiles} />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              className="form-input"
              value={newImageUrl}
              onChange={(event) => setNewImageUrl(event.target.value)}
              placeholder="Paste image URL"
            />
            <button type="button" className="admin-btn-primary" onClick={addImageUrl}>
              <Plus className="h-4 w-4" />
              Add URL
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(form.images || []).map((image, index) => (
              <div key={`${image}-${index}`} className="overflow-hidden rounded-[8px] border border-espresso/10 bg-white">
                <img src={image} alt="" className="aspect-square w-full object-cover" />
                <div className="grid grid-cols-4 gap-1 p-2">
                  <IconButton
                    title="Set main image"
                    icon={Star}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        images: [
                          image,
                          ...(current.images || []).filter((item) => item !== image),
                        ],
                      }))
                    }
                  />
                  <IconButton title="Move left" icon={ChevronLeft} onClick={() => moveImage(index, -1)} />
                  <IconButton title="Move right" icon={ChevronRight} onClick={() => moveImage(index, 1)} />
                  <IconButton title="Remove" icon={Trash2} onClick={() => removeImage(index)} danger />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Product Video">
              <input className="form-input" value={form.productVideoUrl} onChange={(event) => update("productVideoUrl", event.target.value)} placeholder="https://..." />
            </Field>
            <Field label="360 Product">
              <input className="form-input" value={form.product360Url} onChange={(event) => update("product360Url", event.target.value)} placeholder="https://..." />
            </Field>
          </div>
        </AdminSection>

        <AdminSection title="Pricing & Inventory" icon={CircleDollarSign}>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Price">
              <input className="form-input" type="number" min="0" value={form.price} onChange={(event) => update("price", event.target.value)} />
            </Field>
            <Field label="Compare Price">
              <input className="form-input" type="number" min="0" value={form.comparePrice} onChange={(event) => update("comparePrice", event.target.value)} />
            </Field>
            <Field label="Sale Price">
              <input className="form-input" type="number" min="0" value={form.offerPrice} onChange={(event) => update("offerPrice", event.target.value)} />
            </Field>
            <Field label="SKU">
              <input className="form-input" value={form.sku} onChange={(event) => update("sku", event.target.value)} />
            </Field>
            <Field label="Barcode">
              <input className="form-input" value={form.barcode} onChange={(event) => update("barcode", event.target.value)} />
            </Field>
            <Field label="Stock">
              <input className="form-input" type="number" min="0" value={form.stock} onChange={(event) => update("stock", event.target.value)} />
            </Field>
            <Field label="Low Stock">
              <input className="form-input" type="number" min="0" value={form.lowStockThreshold} onChange={(event) => update("lowStockThreshold", event.target.value)} />
            </Field>
            <Field label="Status">
              <select className="form-input" value={form.availability} onChange={(event) => update("availability", event.target.value)}>
                {productStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </Field>
            <Field label="Scheduled Publish">
              <input className="form-input" type="datetime-local" value={form.scheduledPublishAt || ""} onChange={(event) => update("scheduledPublishAt", event.target.value)} />
            </Field>
          </div>
        </AdminSection>

        <AdminSection title="Variants & Organization" icon={ChevronsUpDown}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Different Sizes">
              <input className="form-input" value={listValue(form.sizes)} onChange={(event) => update("sizes", event.target.value)} placeholder="Small, Medium, Large" />
            </Field>
            <Field label="Different Colors">
              <input className="form-input" value={listValue(form.colors)} onChange={(event) => update("colors", event.target.value)} placeholder="Gold, Cream, Black" />
            </Field>
            <Field label="Material">
              <input className="form-input" value={form.material} onChange={(event) => update("material", event.target.value)} />
            </Field>
            <Field label="Dimensions">
              <input className="form-input" value={form.dimensions} onChange={(event) => update("dimensions", event.target.value)} />
            </Field>
            <Field label="Weight">
              <input className="form-input" value={form.weight} onChange={(event) => update("weight", event.target.value)} />
            </Field>
            <Field label="Tags">
              <input className="form-input" value={listValue(form.tags)} onChange={(event) => update("tags", event.target.value)} />
            </Field>
            <Field label="Collections">
              <input className="form-input" value={listValue(form.collections)} onChange={(event) => update("collections", event.target.value)} placeholder={collections.map((item) => item.name).join(", ")} />
            </Field>
            <Field label="Related Products">
              <select
                className="form-input"
                value=""
                onChange={(event) => {
                  if (!event.target.value) return;
                  update("relatedProductIds", [...new Set([...(form.relatedProductIds || []), event.target.value])]);
                }}
              >
                <option value="">Add related product</option>
                {products.filter((item) => item.id !== form.id).map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
              <p className="mt-2 text-xs font-semibold text-espresso/55">{listValue(form.relatedProductIds)}</p>
            </Field>
          </div>
        </AdminSection>

        <AdminSection title="SEO Fields" icon={Globe2}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Meta Title">
              <input className="form-input" value={form.metaTitle} onChange={(event) => update("metaTitle", event.target.value)} />
            </Field>
            <Field label="Meta Description">
              <textarea className="form-input min-h-24 py-3" value={form.metaDescription} onChange={(event) => update("metaDescription", event.target.value)} />
            </Field>
          </div>
        </AdminSection>
      </div>

      <aside className="space-y-5">
        <AdminSection title="Publishing" icon={CalendarClock}>
          <div className="grid gap-3">
            <CheckToggle label="Featured Product" checked={form.featured} onChange={(value) => update("featured", value)} />
            <CheckToggle label="Festival Product" checked={form.festivalCollection} onChange={(value) => update("festivalCollection", value)} />
            <CheckToggle label="Best Seller" checked={form.bestSeller} onChange={(value) => update("bestSeller", value)} />
            <CheckToggle label="Trending" checked={form.trending} onChange={(value) => update("trending", value)} />
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <button type="button" className="admin-btn" onClick={() => onPreview(previewProduct)}>
              <Eye className="h-4 w-4" />
              Product Preview
            </button>
            <button type="submit" className="admin-btn-primary" disabled={busy}>
              <Save className="h-4 w-4" />
              {busy ? "Saving" : "Save Product"}
            </button>
            <button type="button" className="admin-btn" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </AdminSection>

        <AdminSection title="Preview" icon={Eye}>
          <img
            src={previewProduct.images?.[0] || "/assets/hero-bottle-gallery.png"}
            alt={previewProduct.name}
            className="aspect-[4/5] w-full rounded-[8px] object-cover"
          />
          <p className="mt-4 font-display text-2xl text-ink">{previewProduct.name || "New Product"}</p>
          <p className="mt-1 text-sm font-semibold text-bronze">{previewProduct.category}</p>
          <p className="mt-3 text-sm leading-6 text-espresso/70">{previewProduct.shortDescription || "Short description"}</p>
          <p className="mt-3 font-bold text-ink">{formatPrice(previewProduct.offerPrice || previewProduct.price)}</p>
        </AdminSection>
      </aside>
    </form>
  );
}

function CategoriesPanel({ categories, busy, onSave, onDelete, onQuickAdd }) {
  const [editing, setEditing] = useState(blankCategory);
  const [quickName, setQuickName] = useState("");

  async function submit(event) {
    event.preventDefault();
    await onSave({ ...editing, slug: editing.slug || toSlug(editing.name) });
    setEditing(blankCategory);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <DataCard title="Unlimited Categories">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input className="form-input" value={quickName} onChange={(event) => setQuickName(event.target.value)} placeholder="New category name" />
          <button
            type="button"
            className="admin-btn-primary"
            disabled={busy || !quickName.trim()}
            onClick={async () => {
              await onQuickAdd(quickName);
              setQuickName("");
            }}
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-espresso/10 text-bronze">
                <th className="py-3">Name</th>
                <th className="py-3">Parent</th>
                <th className="py-3">SEO</th>
                <th className="py-3">Sort</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id || category.name} className="border-b border-espresso/10">
                  <td className="py-3 font-display text-xl text-ink">{category.name}</td>
                  <td className="py-3">{categories.find((item) => item.id === category.parentId)?.name || "-"}</td>
                  <td className="py-3">{category.metaTitle ? "Ready" : "-"}</td>
                  <td className="py-3">{category.sortOrder}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1">
                      <IconButton title="Edit" icon={Edit3} onClick={() => setEditing(category)} />
                      <IconButton title="Delete" icon={Trash2} onClick={() => onDelete(category)} danger />
                    </div>
                  </td>
                </tr>
              ))}
              {!categories.length && <EmptyTable colSpan={5} label="No categories yet." />}
            </tbody>
          </table>
        </div>
      </DataCard>

      <AdminSection title={editing.id ? "Edit Category" : "Category Builder"} icon={Tags}>
        <CategoryForm
          value={editing}
          categories={categories}
          busy={busy}
          onChange={setEditing}
          onSubmit={submit}
        />
      </AdminSection>
    </div>
  );
}

function CategoryForm({ value, categories, busy, onChange, onSubmit }) {
  function update(field, nextValue) {
    onChange({ ...value, [field]: nextValue });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Category Name">
        <input className="form-input" value={value.name} onChange={(event) => update("name", event.target.value)} required />
      </Field>
      <Field label="Slug">
        <input className="form-input" value={value.slug} onChange={(event) => update("slug", event.target.value)} placeholder={toSlug(value.name)} />
      </Field>
      <Field label="Nested Under">
        <select className="form-input" value={value.parentId || ""} onChange={(event) => update("parentId", event.target.value)}>
          <option value="">Top level</option>
          {categories.filter((item) => item.id !== value.id).map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Description">
        <textarea className="form-input min-h-24 py-3" value={value.description} onChange={(event) => update("description", event.target.value)} />
      </Field>
      <Field label="Category Image">
        <input className="form-input" value={value.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} />
      </Field>
      <Field label="Category Banner">
        <input className="form-input" value={value.bannerUrl} onChange={(event) => update("bannerUrl", event.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SEO Title">
          <input className="form-input" value={value.metaTitle} onChange={(event) => update("metaTitle", event.target.value)} />
        </Field>
        <Field label="Sort Order">
          <input className="form-input" type="number" value={value.sortOrder} onChange={(event) => update("sortOrder", event.target.value)} />
        </Field>
      </div>
      <Field label="SEO Description">
        <textarea className="form-input min-h-20 py-3" value={value.metaDescription} onChange={(event) => update("metaDescription", event.target.value)} />
      </Field>
      <CheckToggle label="Visible" checked={value.isActive !== false} onChange={(checked) => update("isActive", checked)} />
      <button type="submit" className="admin-btn-primary w-full" disabled={busy}>
        <Save className="h-4 w-4" />
        Save Category
      </button>
    </form>
  );
}

function CollectionsPanel({ collections, busy, onSave, onDelete }) {
  const [editing, setEditing] = useState(blankCollection);

  async function submit(event) {
    event.preventDefault();
    await onSave({ ...editing, slug: editing.slug || toSlug(editing.name) });
    setEditing(blankCollection);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <DataCard title="Collections">
        <CollectionRows collections={collections} onEdit={setEditing} onDelete={onDelete} />
      </DataCard>
      <AdminSection title={editing.id ? "Edit Collection" : "Custom Collection"} icon={Layers3}>
        <CollectionForm value={editing} busy={busy} onChange={setEditing} onSubmit={submit} />
      </AdminSection>
    </div>
  );
}

function FestivalCollectionsPanel({ collections, busy, onSave }) {
  const existing = new Set(collections.map((item) => item.name));
  return (
    <div className="space-y-5">
      <DataCard title="Festival Collections">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {festivalPresets.map((name) => (
            <button
              key={name}
              type="button"
              className="rounded-[8px] border border-espresso/10 bg-porcelain p-4 text-left transition hover:border-champagne hover:bg-white"
              disabled={busy}
              onClick={() =>
                onSave({
                  ...blankCollection,
                  name,
                  slug: toSlug(name),
                  type: "Festival",
                  isActive: true,
                })
              }
            >
              <Gift className="h-5 w-5 text-bronze" />
              <p className="mt-3 font-display text-xl text-ink">{name}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-bronze">
                {existing.has(name) ? "Created" : "Create"}
              </p>
            </button>
          ))}
        </div>
      </DataCard>
      <DataCard title="Active Festival Collections">
        <CollectionRows collections={collections.filter((item) => item.type === "Festival")} onEdit={() => {}} onDelete={() => {}} readonly />
      </DataCard>
    </div>
  );
}

function CollectionRows({ collections, onEdit, onDelete, readonly = false }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-[760px] w-full text-left text-sm">
        <thead>
          <tr className="border-b border-espresso/10 text-bronze">
            <th className="py-3">Name</th>
            <th className="py-3">Type</th>
            <th className="py-3">Status</th>
            <th className="py-3">Sort</th>
            {!readonly && <th className="py-3 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {collections.map((collection) => (
            <tr key={collection.id} className="border-b border-espresso/10">
              <td className="py-3 font-display text-xl text-ink">{collection.name}</td>
              <td className="py-3">{collection.type}</td>
              <td className="py-3">{collection.isActive ? "Active" : "Hidden"}</td>
              <td className="py-3">{collection.sortOrder}</td>
              {!readonly && (
                <td className="py-3">
                  <div className="flex justify-end gap-1">
                    <IconButton title="Edit" icon={Edit3} onClick={() => onEdit(collection)} />
                    <IconButton title="Delete" icon={Trash2} onClick={() => onDelete(collection)} danger />
                  </div>
                </td>
              )}
            </tr>
          ))}
          {!collections.length && <EmptyTable colSpan={readonly ? 4 : 5} label="No collections yet." />}
        </tbody>
      </table>
    </div>
  );
}

function CollectionForm({ value, busy, onChange, onSubmit }) {
  function update(field, nextValue) {
    onChange({ ...value, [field]: nextValue });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Collection Name">
        <input className="form-input" value={value.name} onChange={(event) => update("name", event.target.value)} required />
      </Field>
      <Field label="Slug">
        <input className="form-input" value={value.slug} onChange={(event) => update("slug", event.target.value)} placeholder={toSlug(value.name)} />
      </Field>
      <Field label="Type">
        <select className="form-input" value={value.type} onChange={(event) => update("type", event.target.value)}>
          <option>Custom Collection</option>
          <option>Festival</option>
          <option>Product Line</option>
          <option>Seasonal</option>
        </select>
      </Field>
      <Field label="Description">
        <textarea className="form-input min-h-24 py-3" value={value.description} onChange={(event) => update("description", event.target.value)} />
      </Field>
      <Field label="Image URL">
        <input className="form-input" value={value.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} />
      </Field>
      <Field label="Banner URL">
        <input className="form-input" value={value.bannerUrl} onChange={(event) => update("bannerUrl", event.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SEO Title">
          <input className="form-input" value={value.metaTitle} onChange={(event) => update("metaTitle", event.target.value)} />
        </Field>
        <Field label="Sort Order">
          <input className="form-input" type="number" value={value.sortOrder} onChange={(event) => update("sortOrder", event.target.value)} />
        </Field>
      </div>
      <Field label="SEO Description">
        <textarea className="form-input min-h-20 py-3" value={value.metaDescription} onChange={(event) => update("metaDescription", event.target.value)} />
      </Field>
      <CheckToggle label="Visible" checked={value.isActive !== false} onChange={(checked) => update("isActive", checked)} />
      <button type="submit" className="admin-btn-primary w-full" disabled={busy}>
        <Save className="h-4 w-4" />
        Save Collection
      </button>
    </form>
  );
}

function OrdersPanel({ orders, busy, onUpdate }) {
  const [query, setQuery] = useState("");
  const filtered = orders.filter((order) =>
    [order.orderNumber, order.customerName, order.customerEmail, order.status]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <DataCard
      title="Orders"
      actionLabel="Export CSV"
      onAction={() =>
        exportCsv(
          "tbg-orders.csv",
          orders.map((order) => ({
            order_number: order.orderNumber,
            customer: order.customerName,
            email: order.customerEmail,
            amount: order.totalAmount,
            status: order.status,
            payment_status: order.paymentStatus,
            created_at: order.createdAt,
          })),
        )
      }
    >
      <ToolbarCard>
        <SearchField value={query} onChange={setQuery} placeholder="Search orders" />
        <button type="button" className="admin-btn" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print
        </button>
      </ToolbarCard>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-[980px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-espresso/10 text-bronze">
              <th className="py-3">Invoice</th>
              <th className="py-3">Customer</th>
              <th className="py-3">Amount</th>
              <th className="py-3">Status</th>
              <th className="py-3">Payment</th>
              <th className="py-3">Timeline</th>
              <th className="py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="border-b border-espresso/10">
                <td className="py-3 font-bold text-ink">{order.orderNumber}</td>
                <td className="py-3">
                  <p className="font-semibold">{order.customerName}</p>
                  <p className="text-xs text-espresso/55">{order.customerEmail}</p>
                </td>
                <td className="py-3 font-bold">{formatPrice(order.totalAmount)}</td>
                <td className="py-3">
                  <select
                    className="form-input min-h-10"
                    value={order.status}
                    disabled={busy}
                    onChange={(event) => onUpdate(order.id, { ...order, status: event.target.value })}
                  >
                    {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </td>
                <td className="py-3">
                  <select
                    className="form-input min-h-10"
                    value={order.paymentStatus}
                    disabled={busy}
                    onChange={(event) => onUpdate(order.id, { ...order, paymentStatus: event.target.value })}
                  >
                    <option>Pending</option>
                    <option>Paid</option>
                    <option>Failed</option>
                    <option>Refunded</option>
                  </select>
                </td>
                <td className="py-3 text-xs">{shortDate(order.createdAt)}</td>
                <td className="py-3">
                  <input
                    className="form-input min-h-10"
                    defaultValue={order.notes}
                    onBlur={(event) => event.target.value !== order.notes && onUpdate(order.id, { ...order, notes: event.target.value })}
                  />
                </td>
              </tr>
            ))}
            {!filtered.length && <EmptyTable colSpan={7} label="No orders found." />}
          </tbody>
        </table>
      </div>
    </DataCard>
  );
}

function CustomOrdersPanel({ customOrders, busy, onUpdate }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {customOrders.map((order) => (
        <AdminSection key={order.id} title={order.customerName} icon={PencilRuler}>
          <p className="text-sm leading-6 text-espresso/70">{order.requirements}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <InfoLine label="Budget" value={order.budget || "-"} />
            <InfoLine label="Created" value={shortDate(order.createdAt)} />
            <InfoLine label="Email" value={order.customerEmail} />
            <InfoLine label="Phone" value={order.customerPhone || "-"} />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Status">
              <select className="form-input" value={order.status} disabled={busy} onChange={(event) => onUpdate(order.id, { ...order, status: event.target.value })}>
                {customOrderStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </Field>
            <Field label="Assign">
              <input className="form-input" defaultValue={order.assignedTo} onBlur={(event) => event.target.value !== order.assignedTo && onUpdate(order.id, { ...order, assignedTo: event.target.value })} />
            </Field>
          </div>
          <Field label="Reply" className="mt-4">
            <textarea className="form-input min-h-24 py-3" defaultValue={order.adminReply} onBlur={(event) => event.target.value !== order.adminReply && onUpdate(order.id, { ...order, adminReply: event.target.value })} />
          </Field>
          <div className="mt-4 flex flex-wrap gap-2">
            {order.customerPhone && (
              <a className="admin-btn-primary" href={getWhatsAppLink("your custom order", order.requirements)} target="_blank" rel="noreferrer">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            )}
            {order.customerEmail && (
              <a className="admin-btn" href={`mailto:${order.customerEmail}`}>
                <Mail className="h-4 w-4" />
                Email
              </a>
            )}
            {order.attachmentUrls.map((url) => (
              <a key={url} className="admin-btn" href={url} target="_blank" rel="noreferrer">
                <Download className="h-4 w-4" />
                Attachment
              </a>
            ))}
          </div>
        </AdminSection>
      ))}
      {!customOrders.length && <EmptyState title="No custom orders yet." />}
    </div>
  );
}

function CustomersPanel({ customers, orders, busy, onUpdate }) {
  const [query, setQuery] = useState("");
  const filtered = customers.filter((customer) =>
    [customer.fullName, customer.email, customer.phone].join(" ").toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <DataCard
      title="Customers"
      actionLabel="Export CSV"
      onAction={() =>
        exportCsv(
          "tbg-customers.csv",
          customers.map((customer) => ({
            name: customer.fullName,
            email: customer.email,
            phone: customer.phone,
            banned: customer.banned,
            created_at: customer.createdAt,
          })),
        )
      }
    >
      <ToolbarCard>
        <SearchField value={query} onChange={setQuery} placeholder="Search customers" />
      </ToolbarCard>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-[980px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-espresso/10 text-bronze">
              <th className="py-3">Customer</th>
              <th className="py-3">Orders</th>
              <th className="py-3">Wishlist</th>
              <th className="py-3">Addresses</th>
              <th className="py-3">Notes</th>
              <th className="py-3">Ban</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((customer) => {
              const customerOrders = orders.filter((order) => order.customerEmail === customer.email);
              return (
                <tr key={customer.id} className="border-b border-espresso/10 align-top">
                  <td className="py-3">
                    <p className="font-display text-xl text-ink">{customer.fullName}</p>
                    <p className="text-xs text-espresso/55">{customer.email}</p>
                  </td>
                  <td className="py-3">{customerOrders.length}</td>
                  <td className="py-3">{customer.wishlist?.length || 0}</td>
                  <td className="py-3">{customer.addresses?.length || 0}</td>
                  <td className="py-3">
                    <textarea className="form-input min-h-20 py-3" defaultValue={customer.notes} onBlur={(event) => event.target.value !== customer.notes && onUpdate(customer.id, { ...customer, notes: event.target.value })} />
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      className={customer.banned ? "admin-btn-danger" : "admin-btn"}
                      disabled={busy}
                      onClick={() => onUpdate(customer.id, { ...customer, banned: !customer.banned })}
                    >
                      {customer.banned ? "Unban" : "Ban"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {!filtered.length && <EmptyTable colSpan={6} label="No customers found." />}
          </tbody>
        </table>
      </div>
    </DataCard>
  );
}

function ReviewsPanel({ reviews, products, busy, onUpdate }) {
  return (
    <DataCard title="Reviews">
      <div className="overflow-x-auto">
        <table className="min-w-[980px] w-full text-left text-sm">
          <thead>
            <tr className="border-b border-espresso/10 text-bronze">
              <th className="py-3">Review</th>
              <th className="py-3">Product</th>
              <th className="py-3">Rating</th>
              <th className="py-3">Status</th>
              <th className="py-3">Reply</th>
              <th className="py-3">Featured</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr key={review.id} className="border-b border-espresso/10 align-top">
                <td className="py-3">
                  <p className="font-display text-xl text-ink">{review.customerName}</p>
                  <p className="max-w-sm text-sm leading-6 text-espresso/70">{review.comment}</p>
                </td>
                <td className="py-3">{products.find((product) => product.id === review.productId)?.name || "-"}</td>
                <td className="py-3">{review.rating} / 5</td>
                <td className="py-3">
                  <select className="form-input min-h-10" value={review.status} disabled={busy} onChange={(event) => onUpdate(review.id, { ...review, status: event.target.value })}>
                    {reviewStatuses.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </td>
                <td className="py-3">
                  <textarea className="form-input min-h-20 py-3" defaultValue={review.reply} onBlur={(event) => event.target.value !== review.reply && onUpdate(review.id, { ...review, reply: event.target.value })} />
                </td>
                <td className="py-3">
                  <CheckToggle label="Featured" checked={review.featured} onChange={(checked) => onUpdate(review.id, { ...review, featured: checked })} />
                </td>
              </tr>
            ))}
            {!reviews.length && <EmptyTable colSpan={6} label="No reviews yet." />}
          </tbody>
        </table>
      </div>
    </DataCard>
  );
}

function MediaPanel({ mediaAssets, busy, onUpload, onSave, onDelete, onCopy }) {
  const [files, setFiles] = useState([]);
  const [folder, setFolder] = useState("library");
  const [query, setQuery] = useState("");
  const filtered = mediaAssets.filter((asset) =>
    [asset.name, asset.folder, asset.usedIn].join(" ").toLowerCase().includes(query.toLowerCase()),
  );

  async function upload() {
    await onUpload(files, folder);
    setFiles([]);
  }

  return (
    <div className="space-y-5">
      <AdminSection title="Upload Images" icon={Upload}>
        <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
          <ImageDropzone files={files} onFilesChange={setFiles} />
          <div className="space-y-3">
            <Field label="Folder">
              <input className="form-input" value={folder} onChange={(event) => setFolder(event.target.value)} />
            </Field>
            <button type="button" className="admin-btn-primary w-full" disabled={busy || !files.length} onClick={upload}>
              <Upload className="h-4 w-4" />
              Upload
            </button>
          </div>
        </div>
      </AdminSection>

      <DataCard title="Media Library">
        <ToolbarCard>
          <SearchField value={query} onChange={setQuery} placeholder="Search media" />
        </ToolbarCard>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((asset) => (
            <div key={asset.id} className="overflow-hidden rounded-[8px] border border-espresso/10 bg-porcelain">
              <img src={asset.url} alt={asset.altText || asset.name} className="aspect-square w-full object-cover" />
              <div className="space-y-3 p-3">
                <input className="form-input min-h-10" defaultValue={asset.name} onBlur={(event) => event.target.value !== asset.name && onSave({ ...asset, name: event.target.value })} />
                <input className="form-input min-h-10" defaultValue={asset.folder} onBlur={(event) => event.target.value !== asset.folder && onSave({ ...asset, folder: event.target.value })} />
                <input className="form-input min-h-10" defaultValue={asset.usedIn} placeholder="Used in products" onBlur={(event) => event.target.value !== asset.usedIn && onSave({ ...asset, usedIn: event.target.value })} />
                <div className="flex gap-1">
                  <IconButton title="Preview" icon={Eye} onClick={() => window.open(asset.url, "_blank", "noopener,noreferrer")} />
                  <IconButton title="Copy URL" icon={Copy} onClick={() => onCopy(asset.url)} />
                  <IconButton title="Delete" icon={Trash2} onClick={() => onDelete(asset)} danger />
                </div>
              </div>
            </div>
          ))}
          {!filtered.length && <EmptyState title="No media assets yet." />}
        </div>
      </DataCard>
    </div>
  );
}

function DiscountsPanel({ discounts, busy, onSave, onDelete }) {
  const [editing, setEditing] = useState(blankDiscount);

  async function submit(event) {
    event.preventDefault();
    await onSave(editing);
    setEditing(blankDiscount);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <DataCard title="Coupons & Discount Codes">
        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full text-left text-sm">
            <thead>
              <tr className="border-b border-espresso/10 text-bronze">
                <th className="py-3">Code</th>
                <th className="py-3">Title</th>
                <th className="py-3">Value</th>
                <th className="py-3">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {discounts.map((discount) => (
                <tr key={discount.id} className="border-b border-espresso/10">
                  <td className="py-3 font-bold text-ink">{discount.code}</td>
                  <td className="py-3">{discount.title}</td>
                  <td className="py-3">{discount.discountType === "percentage" ? `${discount.value}%` : formatPrice(discount.value)}</td>
                  <td className="py-3">{discount.isActive ? "Active" : "Disabled"}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1">
                      <IconButton title="Edit" icon={Edit3} onClick={() => setEditing(discount)} />
                      <IconButton title="Delete" icon={Trash2} onClick={() => onDelete(discount)} danger />
                    </div>
                  </td>
                </tr>
              ))}
              {!discounts.length && <EmptyTable colSpan={5} label="No discounts yet." />}
            </tbody>
          </table>
        </div>
      </DataCard>

      <AdminSection title="Discount Code" icon={BadgePercent}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Code">
            <input className="form-input" value={editing.code} onChange={(event) => setEditing({ ...editing, code: event.target.value })} required />
          </Field>
          <Field label="Title">
            <input className="form-input" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select className="form-input" value={editing.discountType} onChange={(event) => setEditing({ ...editing, discountType: event.target.value })}>
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
              </select>
            </Field>
            <Field label="Value">
              <input className="form-input" type="number" value={editing.value} onChange={(event) => setEditing({ ...editing, value: event.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts">
              <input className="form-input" type="datetime-local" value={editing.startsAt || ""} onChange={(event) => setEditing({ ...editing, startsAt: event.target.value })} />
            </Field>
            <Field label="Ends">
              <input className="form-input" type="datetime-local" value={editing.endsAt || ""} onChange={(event) => setEditing({ ...editing, endsAt: event.target.value })} />
            </Field>
          </div>
          <CheckToggle label="Active" checked={editing.isActive !== false} onChange={(checked) => setEditing({ ...editing, isActive: checked })} />
          <button type="submit" className="admin-btn-primary w-full" disabled={busy}>
            <Save className="h-4 w-4" />
            Save Discount
          </button>
        </form>
      </AdminSection>
    </div>
  );
}

function AnalyticsPanel({ analytics, graphs, products, orders, customers }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatMini label="Visitors" value="-" note="future" icon={Globe2} />
        <StatMini label="Popular Products" value={products.filter((item) => item.viewCount > 0).length} icon={Eye} />
        <StatMini label="Conversion Rate" value="-" note="future" icon={BarChart3} />
        <StatMini label="Revenue Graph" value={formatPrice(analytics.revenue || 0)} icon={CircleDollarSign} />
        <StatMini label="Top Categories" value={graphs.topCategories.length} icon={Tags} />
        <StatMini label="Search Terms" value="-" note="future" icon={Search} />
        <StatMini label="Device Statistics" value="-" note="future" icon={PanelLeftClose} />
        <StatMini label="Customers" value={customers.length} icon={Users} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <MiniBarChart title="Revenue Graph" rows={orders.map((order) => ({ label: order.orderNumber, value: Number(order.totalAmount || 0) })).slice(0, 8)} icon={CircleDollarSign} currency />
        <MiniBarChart title="Popular Products" rows={graphs.mostViewed} icon={Eye} />
        <MiniBarChart title="Top Categories" rows={graphs.topCategories} icon={Tags} />
        <MiniBarChart title="Monthly Orders" rows={graphs.monthlyOrders} icon={ShoppingBag} />
      </div>
    </div>
  );
}

function MarketingPanel({ settings, busy, discounts, onSave, onOpenDiscounts }) {
  const [form, setForm] = useState(settings);
  useEffect(() => setForm(settings), [settings]);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <AdminSection title="Marketing" icon={Megaphone}>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(form);
          }}
        >
          <Field label="Announcement Bar">
            <input className="form-input" value={form.announcementText || ""} onChange={(event) => setForm({ ...form, announcementText: event.target.value })} />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Instagram Link">
              <input className="form-input" value={form.instagramUrl || ""} onChange={(event) => setForm({ ...form, instagramUrl: event.target.value })} />
            </Field>
            <Field label="WhatsApp Campaign">
              <input className="form-input" value={form.whatsappNumber || ""} onChange={(event) => setForm({ ...form, whatsappNumber: event.target.value })} />
            </Field>
            <Field label="Meta Pixel">
              <input className="form-input" value={form.metaPixelId || ""} onChange={(event) => setForm({ ...form, metaPixelId: event.target.value })} />
            </Field>
            <Field label="Google Analytics">
              <input className="form-input" value={form.googleAnalyticsId || ""} onChange={(event) => setForm({ ...form, googleAnalyticsId: event.target.value })} />
            </Field>
            <Field label="Google Tag Manager">
              <input className="form-input" value={form.googleTagManagerId || ""} onChange={(event) => setForm({ ...form, googleTagManagerId: event.target.value })} />
            </Field>
            <Field label="Sitemap">
              <input className="form-input" value={form.sitemapUrl || ""} onChange={(event) => setForm({ ...form, sitemapUrl: event.target.value })} />
            </Field>
          </div>
          <Field label="Robots.txt">
            <textarea className="form-input min-h-28 py-3" value={form.robotsText || ""} onChange={(event) => setForm({ ...form, robotsText: event.target.value })} />
          </Field>
          <button type="submit" className="admin-btn-primary" disabled={busy}>
            <Save className="h-4 w-4" />
            Save Marketing
          </button>
        </form>
      </AdminSection>
      <DataCard title="Offers" actionLabel="Manage Discounts" onAction={onOpenDiscounts}>
        <CompactRows
          rows={discounts.slice(0, 6).map((discount) => ({
            title: discount.code,
            meta: discount.title,
            value: discount.isActive ? "Active" : "Off",
          }))}
          empty="No active offers."
        />
      </DataCard>
    </div>
  );
}

function WebsiteContentPanel({ settings, homepageSections, busy, onSaveSettings, onSaveSection }) {
  return (
    <div className="space-y-5">
      <SettingsPanel settings={settings} busy={busy} onSave={onSaveSettings} compact />
      <HomepageBuilderPanel sections={homepageSections} settings={settings} busy={busy} onSaveSection={onSaveSection} onSaveSettings={onSaveSettings} />
    </div>
  );
}

function HomepageBuilderPanel({ sections, settings, busy, onSaveSection, onSaveSettings }) {
  const [hero, setHero] = useState(settings);
  const [editing, setEditing] = useState({
    sectionKey: "featured-products",
    title: "",
    subtitle: "",
    content: {},
    imageUrl: "",
    isEnabled: true,
    sortOrder: 0,
  });

  useEffect(() => setHero(settings), [settings]);

  async function submitHero(event) {
    event.preventDefault();
    await onSaveSettings(hero);
  }

  async function submitSection(event) {
    event.preventDefault();
    await onSaveSection(editing);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <AdminSection title="Hero Banner" icon={Home}>
        <form onSubmit={submitHero} className="grid gap-4">
          <Field label="Hero Text">
            <input className="form-input" value={hero.heroTitle || ""} onChange={(event) => setHero({ ...hero, heroTitle: event.target.value })} />
          </Field>
          <Field label="Subtitle">
            <input className="form-input" value={hero.heroSubtitle || ""} onChange={(event) => setHero({ ...hero, heroSubtitle: event.target.value })} />
          </Field>
          <Field label="Kicker">
            <input className="form-input" value={hero.heroKicker || ""} onChange={(event) => setHero({ ...hero, heroKicker: event.target.value })} />
          </Field>
          <Field label="Copy">
            <textarea className="form-input min-h-28 py-3" value={hero.heroCopy || ""} onChange={(event) => setHero({ ...hero, heroCopy: event.target.value })} />
          </Field>
          <Field label="Hero Background Image">
            <input className="form-input" value={hero.heroBackgroundImage || ""} onChange={(event) => setHero({ ...hero, heroBackgroundImage: event.target.value })} placeholder="/assets/hero-bottle-gallery.png" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Primary Button">
              <input className="form-input" value={hero.heroPrimaryLabel || ""} onChange={(event) => setHero({ ...hero, heroPrimaryLabel: event.target.value })} />
            </Field>
            <Field label="Secondary Button">
              <input className="form-input" value={hero.heroSecondaryLabel || ""} onChange={(event) => setHero({ ...hero, heroSecondaryLabel: event.target.value })} />
            </Field>
          </div>
          <button type="submit" className="admin-btn-primary" disabled={busy}>
            <Save className="h-4 w-4" />
            Save Hero
          </button>
        </form>
      </AdminSection>

      <AdminSection title="Sections" icon={Layers3}>
        <div className="space-y-3">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className="w-full rounded-[8px] border border-espresso/10 bg-porcelain p-3 text-left hover:border-champagne"
              onClick={() => setEditing(section)}
            >
              <p className="font-display text-xl text-ink">{section.title || section.sectionKey}</p>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-bronze">
                {section.isEnabled ? "Enabled" : "Hidden"} | Sort {section.sortOrder}
              </p>
            </button>
          ))}
          {!sections.length && <EmptyState title="No homepage sections yet." />}
        </div>
        <form onSubmit={submitSection} className="mt-5 space-y-4 border-t border-espresso/10 pt-5">
          <Field label="Section Key">
            <input className="form-input" value={editing.sectionKey} onChange={(event) => setEditing({ ...editing, sectionKey: event.target.value })} />
          </Field>
          <Field label="Title">
            <input className="form-input" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
          </Field>
          <Field label="Subtitle">
            <textarea className="form-input min-h-20 py-3" value={editing.subtitle} onChange={(event) => setEditing({ ...editing, subtitle: event.target.value })} />
          </Field>
          <Field label="Image / Video URL">
            <input className="form-input" value={editing.imageUrl} onChange={(event) => setEditing({ ...editing, imageUrl: event.target.value })} />
          </Field>
          <Field label="Sort Order">
            <input className="form-input" type="number" value={editing.sortOrder} onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })} />
          </Field>
          <CheckToggle label="Enabled" checked={editing.isEnabled !== false} onChange={(checked) => setEditing({ ...editing, isEnabled: checked })} />
          <button type="submit" className="admin-btn-primary w-full" disabled={busy}>
            <Save className="h-4 w-4" />
            Save Section
          </button>
        </form>
      </AdminSection>
    </div>
  );
}

function BannerManagerPanel({ banners, busy, onSave, onDelete }) {
  const [editing, setEditing] = useState(blankBanner);

  async function submit(event) {
    event.preventDefault();
    await onSave(editing);
    setEditing(blankBanner);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <DataCard title="Banner Manager">
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {banners.map((banner) => (
            <article key={banner.id} className="overflow-hidden rounded-[8px] border border-espresso/10 bg-porcelain">
              <div className="aspect-[16/9] bg-ink">
                {banner.imageUrl ? (
                  <img src={banner.imageUrl} alt={banner.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-champagne">
                    <Megaphone className="h-8 w-8" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-2xl leading-tight text-ink">{banner.title}</p>
                    <p className="mt-1 truncate text-xs font-bold uppercase tracking-[0.12em] text-bronze">
                      {banner.placement} | Sort {banner.sortOrder}
                    </p>
                  </div>
                  <StatusPill status={banner.isActive ? "Active" : "Draft"} />
                </div>
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-espresso/70">{banner.subtitle || "No subtitle added."}</p>
                <div className="mt-4 flex gap-1">
                  <IconButton title="Edit" icon={Edit3} onClick={() => setEditing(banner)} />
                  <IconButton title="Delete" icon={Trash2} onClick={() => onDelete(banner)} danger />
                </div>
              </div>
            </article>
          ))}
          {!banners.length && <EmptyState title="No banners yet." />}
        </div>
      </DataCard>

      <AdminSection title={editing.id ? "Edit Banner" : "New Banner"} icon={Megaphone}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Banner Title">
            <input className="form-input" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} required />
          </Field>
          <Field label="Subtitle">
            <textarea className="form-input min-h-24 py-3" value={editing.subtitle} onChange={(event) => setEditing({ ...editing, subtitle: event.target.value })} />
          </Field>
          <Field label="Image URL">
            <input className="form-input" value={editing.imageUrl} onChange={(event) => setEditing({ ...editing, imageUrl: event.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Button Text">
              <input className="form-input" value={editing.buttonLabel} onChange={(event) => setEditing({ ...editing, buttonLabel: event.target.value })} />
            </Field>
            <Field label="Button URL">
              <input className="form-input" value={editing.buttonUrl} onChange={(event) => setEditing({ ...editing, buttonUrl: event.target.value })} />
            </Field>
            <Field label="Placement">
              <select className="form-input" value={editing.placement} onChange={(event) => setEditing({ ...editing, placement: event.target.value })}>
                <option value="homepage">Homepage</option>
                <option value="announcement">Announcement Bar</option>
                <option value="products">Products Page</option>
                <option value="festival">Festival Collection</option>
              </select>
            </Field>
            <Field label="Sort Order">
              <input className="form-input" type="number" value={editing.sortOrder} onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })} />
            </Field>
            <Field label="Starts">
              <input className="form-input" type="datetime-local" value={editing.startsAt || ""} onChange={(event) => setEditing({ ...editing, startsAt: event.target.value })} />
            </Field>
            <Field label="Ends">
              <input className="form-input" type="datetime-local" value={editing.endsAt || ""} onChange={(event) => setEditing({ ...editing, endsAt: event.target.value })} />
            </Field>
          </div>
          <CheckToggle label="Active" checked={editing.isActive !== false} onChange={(checked) => setEditing({ ...editing, isActive: checked })} />
          <button type="submit" className="admin-btn-primary w-full" disabled={busy}>
            <Save className="h-4 w-4" />
            Save Banner
          </button>
        </form>
      </AdminSection>
    </div>
  );
}

function TestimonialsPanel({ testimonials, busy, onSave, onDelete }) {
  const [editing, setEditing] = useState(blankTestimonial);

  async function submit(event) {
    event.preventDefault();
    await onSave(editing);
    setEditing(blankTestimonial);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <DataCard title="Testimonials">
        <CompactRows
          rows={testimonials.map((testimonial) => ({
            title: testimonial.customerName,
            meta: testimonial.quote,
            value: `${testimonial.rating}/5`,
            action: () => setEditing(testimonial),
          }))}
          empty="No testimonials yet."
        />
        <div className="mt-4 grid gap-2">
          {testimonials.map((testimonial) => (
            <button key={testimonial.id} type="button" className="admin-btn-danger justify-center" onClick={() => onDelete(testimonial)}>
              Delete {testimonial.customerName}
            </button>
          ))}
        </div>
      </DataCard>
      <AdminSection title="Testimonial" icon={MessageCircle}>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Customer Name">
            <input className="form-input" value={editing.customerName} onChange={(event) => setEditing({ ...editing, customerName: event.target.value })} required />
          </Field>
          <Field label="Quote">
            <textarea className="form-input min-h-28 py-3" value={editing.quote} onChange={(event) => setEditing({ ...editing, quote: event.target.value })} required />
          </Field>
          <Field label="Rating">
            <input className="form-input" type="number" min="1" max="5" value={editing.rating} onChange={(event) => setEditing({ ...editing, rating: event.target.value })} />
          </Field>
          <Field label="Image">
            <input className="form-input" value={editing.imageUrl} onChange={(event) => setEditing({ ...editing, imageUrl: event.target.value })} />
          </Field>
          <Field label="Sort Order">
            <input className="form-input" type="number" value={editing.sortOrder} onChange={(event) => setEditing({ ...editing, sortOrder: event.target.value })} />
          </Field>
          <CheckToggle label="Featured Review" checked={editing.isFeatured !== false} onChange={(checked) => setEditing({ ...editing, isFeatured: checked })} />
          <button type="submit" className="admin-btn-primary w-full" disabled={busy}>
            <Save className="h-4 w-4" />
            Save Testimonial
          </button>
        </form>
      </AdminSection>
    </div>
  );
}

function SettingsPanel({ settings, busy, onSave, compact = false }) {
  const [form, setForm] = useState(settings);
  useEffect(() => setForm(settings), [settings]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <AdminSection title={compact ? "Store Content" : "Settings"} icon={Settings}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(form);
        }}
        className="space-y-5"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Store Name">
            <input className="form-input" value={form.storeName || ""} onChange={(event) => update("storeName", event.target.value)} />
          </Field>
          <Field label="Logo">
            <input className="form-input" value={form.logoUrl || ""} onChange={(event) => update("logoUrl", event.target.value)} />
          </Field>
          <Field label="Favicon">
            <input className="form-input" value={form.faviconUrl || ""} onChange={(event) => update("faviconUrl", event.target.value)} />
          </Field>
          <Field label="WhatsApp Number">
            <input className="form-input" value={form.whatsappNumber || ""} onChange={(event) => update("whatsappNumber", event.target.value)} />
          </Field>
          <Field label="Instagram">
            <input className="form-input" value={form.instagramUrl || ""} onChange={(event) => update("instagramUrl", event.target.value)} />
          </Field>
          <Field label="Facebook">
            <input className="form-input" value={form.facebookUrl || ""} onChange={(event) => update("facebookUrl", event.target.value)} />
          </Field>
          <Field label="Pinterest">
            <input className="form-input" value={form.pinterestUrl || ""} onChange={(event) => update("pinterestUrl", event.target.value)} />
          </Field>
          <Field label="Etsy">
            <input className="form-input" value={form.etsyShopUrl || ""} onChange={(event) => update("etsyShopUrl", event.target.value)} />
          </Field>
          <Field label="Email">
            <input className="form-input" type="email" value={form.contactEmail || ""} onChange={(event) => update("contactEmail", event.target.value)} />
          </Field>
          <Field label="Currency">
            <input className="form-input" value={form.currency || "INR"} onChange={(event) => update("currency", event.target.value)} />
          </Field>
          <Field label="Tax">
            <input className="form-input" value={form.taxRate || ""} onChange={(event) => update("taxRate", event.target.value)} />
          </Field>
          <Field label="Theme">
            <select className="form-input" value={form.themeMode || "system"} onChange={(event) => update("themeMode", event.target.value)}>
              <option value="system">System</option>
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </Field>
          <Field label="Primary Color">
            <input className="form-input" value={form.themePrimaryColor || ""} onChange={(event) => update("themePrimaryColor", event.target.value)} placeholder="#0f0c0a" />
          </Field>
          <Field label="Accent Color">
            <input className="form-input" value={form.themeAccentColor || ""} onChange={(event) => update("themeAccentColor", event.target.value)} placeholder="#d5b56f" />
          </Field>
          <Field label="Background Color">
            <input className="form-input" value={form.themeBackgroundColor || ""} onChange={(event) => update("themeBackgroundColor", event.target.value)} placeholder="#fbf5ea" />
          </Field>
          <Field label="Text Color">
            <input className="form-input" value={form.themeTextColor || ""} onChange={(event) => update("themeTextColor", event.target.value)} placeholder="#211814" />
          </Field>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Business Address">
            <textarea className="form-input min-h-28 py-3" value={form.businessAddress || ""} onChange={(event) => update("businessAddress", event.target.value)} />
          </Field>
          <Field label="Shipping">
            <textarea className="form-input min-h-28 py-3" value={form.shippingPolicy || ""} onChange={(event) => update("shippingPolicy", event.target.value)} />
          </Field>
          <Field label="Footer Text">
            <textarea className="form-input min-h-28 py-3" value={form.footerText || ""} onChange={(event) => update("footerText", event.target.value)} />
          </Field>
        </div>
        <button type="submit" className="admin-btn-primary" disabled={busy}>
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </form>
    </AdminSection>
  );
}

function UsersRolesPanel({ profiles, session, busy, onUpdateRole }) {
  const admins = profiles.filter((profile) => profile.role === "admin" || profile.role === "super_admin");
  const roles = [
    { label: "Super Admin / Admin", description: "Full access", count: admins.length },
    { label: "Manager", description: "Orders, products, customers", count: profiles.filter((p) => p.role === "manager").length },
    { label: "Editor", description: "Catalog and content", count: profiles.filter((p) => p.role === "editor").length },
    { label: "Customer", description: "Default role", count: profiles.filter((p) => p.role === "customer").length },
  ];
  return (
    <div className="grid gap-5 xl:grid-cols-4">
      {roles.map((role) => (
        <AdminSection key={role.label} title={role.label} icon={UserCog}>
          <p className="text-sm font-semibold text-espresso/65">{role.description}</p>
          <p className="mt-4 font-display text-4xl text-ink">{role.count}</p>
        </AdminSection>
      ))}
      <DataCard title="Users & Roles" className="xl:col-span-4">
        <div className="divide-y divide-espresso/10">
          {profiles.map((profile) => (
            <div key={profile.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <span className="block truncate font-bold text-ink">{profile.fullName || "User"}</span>
                <span className="block truncate text-sm text-espresso/58">{profile.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <select 
                  className="form-input min-h-9 py-1 text-sm font-bold"
                  value={profile.role}
                  onChange={(e) => onUpdateRole(profile.id, { role: e.target.value })}
                  disabled={busy || profile.role === "super_admin"}
                >
                  <option value="super_admin" disabled>Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="editor">Editor</option>
                  <option value="customer">Customer</option>
                </select>
              </div>
            </div>
          ))}
          {!profiles.length && <p className="py-8 text-center text-sm font-semibold text-espresso/55">No users found.</p>}
        </div>
      </DataCard>
    </div>
  );
}

function BackupPanel({ cms, onExport }) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <AdminSection title="Backup" icon={FileArchive}>
        <button type="button" className="admin-btn-primary w-full" onClick={onExport}>
          <Download className="h-4 w-4" />
          Export JSON
        </button>
      </AdminSection>
      <AdminSection title="Restore" icon={RefreshCcw}>
        <input type="file" accept="application/json" className="form-input" />
        <p className="mt-3 text-sm font-semibold text-espresso/60">
          Restore imports should be reviewed before writing to Supabase.
        </p>
      </AdminSection>
      <AdminSection title="Snapshot" icon={ClipboardList}>
        <InfoLine label="Products" value={cms.products?.length || 0} />
        <InfoLine label="Orders" value={cms.orders?.length || 0} />
        <InfoLine label="Customers" value={cms.customers?.length || 0} />
      </AdminSection>
    </div>
  );
}

function LogsPanel({ warnings, products, orders, customOrders }) {
  const rows = [
    ...warnings.map((warning) => ({ title: "Schema warning", meta: warning, value: "Warning" })),
    ...products.slice(0, 4).map((product) => ({ title: "Product", meta: product.name, value: shortDate(product.updatedAt || product.createdAt) })),
    ...orders.slice(0, 4).map((order) => ({ title: "Order", meta: order.orderNumber, value: order.status })),
    ...customOrders.slice(0, 4).map((order) => ({ title: "Custom order", meta: order.customerName, value: order.status })),
  ];
  return (
    <DataCard title="Logs">
      <CompactRows rows={rows} empty="No logs yet." />
    </DataCard>
  );
}

function ProfilePanel({ session, onLogout }) {
  return (
    <AdminSection title="Profile" icon={ShieldCheck}>
      <InfoLine label="Email" value={session.user?.email || "-"} />
      <InfoLine label="User ID" value={session.user?.id || "-"} />
      <button type="button" className="admin-btn-primary mt-5" onClick={onLogout}>
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </AdminSection>
  );
}

function MiniBarChart({ title, rows, icon: Icon, currency = false }) {
  const max = Math.max(1, ...rows.map((row) => Number(row.value || 0)));
  return (
    <div className="rounded-[8px] border border-espresso/10 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-ink text-champagne">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="font-display text-2xl text-ink">{title}</h2>
      </div>
      <div className="mt-5 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[120px_1fr_72px] items-center gap-3 text-sm">
            <span className="truncate font-semibold text-espresso/70">{row.label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-parchment">
              <span
                className="block h-full rounded-full bg-champagne"
                style={{ width: `${Math.max(6, (Number(row.value || 0) / max) * 100)}%` }}
              />
            </span>
            <span className="text-right font-bold text-ink">
              {currency ? formatPrice(row.value) : row.value}
            </span>
          </div>
        ))}
        {!rows.length && <p className="py-6 text-center text-sm font-semibold text-espresso/55">No data yet.</p>}
      </div>
    </div>
  );
}

function DataCard({ title, actionLabel, onAction, children, className }) {
  return (
    <section className={classNames("rounded-[8px] border border-espresso/10 bg-white p-5 shadow-sm", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        {actionLabel && (
          <button type="button" className="admin-btn" onClick={onAction}>
            {actionLabel}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function AdminSection({ title, icon: Icon, children }) {
  return (
    <section className="rounded-[8px] border border-espresso/10 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-ink text-champagne">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="font-display text-2xl text-ink">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ToolbarCard({ children }) {
  return (
    <div className="flex flex-col gap-3 rounded-[8px] border border-espresso/10 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
      {children}
    </div>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <label className={classNames("block", className)}>
      <span className="form-label">{label}</span>
      {children}
    </label>
  );
}

function Select({ value, onChange, children }) {
  return (
    <select className="form-input min-h-11 min-w-[150px]" value={value} onChange={(event) => onChange(event.target.value)}>
      {children}
    </select>
  );
}

function SearchField({ value, onChange, placeholder }) {
  return (
    <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-3 text-sm">
      <Search className="h-4 w-4 text-bronze" />
      <input className="w-full bg-transparent font-semibold outline-none" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

function CheckToggle({ label, checked, onChange }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 rounded-[8px] border border-espresso/10 bg-porcelain px-3 text-sm font-bold text-ink">
      <span>{label}</span>
      <input type="checkbox" className="h-4 w-4 accent-ink" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

function IconButton({ title, icon: Icon, onClick, danger = false }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={classNames(
        "grid h-9 w-9 place-items-center rounded-[8px] border transition",
        danger
          ? "border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
          : "border-espresso/10 bg-white text-espresso/70 hover:border-champagne hover:text-ink",
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function StatusPill({ status }) {
  const classes = {
    Active: "bg-green-100 text-green-800",
    Draft: "bg-neutral-200 text-neutral-800",
    Scheduled: "bg-blue-100 text-blue-800",
    "Sold Out": "bg-red-100 text-red-800",
    Archived: "bg-espresso/10 text-espresso",
  };
  return (
    <span className={classNames("inline-flex rounded-full px-3 py-1 text-xs font-bold", classes[status] || classes.Draft)}>
      {status}
    </span>
  );
}

function SmallPill({ children }) {
  return (
    <span className="rounded-full bg-champagne/35 px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-bronze">
      {children}
    </span>
  );
}

function StatMini({ label, value, note, icon: Icon }) {
  return (
    <div className="rounded-[8px] border border-espresso/10 bg-white p-5 shadow-sm">
      <Icon className="h-5 w-5 text-bronze" />
      <p className="mt-4 font-display text-3xl text-ink">{value}</p>
      <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.12em] text-bronze">{label}</p>
      {note && <p className="mt-2 text-xs font-semibold text-espresso/50">{note}</p>}
    </div>
  );
}

function CompactRows({ rows, empty }) {
  if (!rows.length) return <p className="py-8 text-center text-sm font-semibold text-espresso/55">{empty}</p>;
  return (
    <div className="divide-y divide-espresso/10">
      {rows.map((row, index) => {
        const Component = row.action ? "button" : "div";
        return (
          <Component
            key={`${row.title}-${index}`}
            type={row.action ? "button" : undefined}
            onClick={row.action}
            className={classNames(
              "grid w-full grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 text-left",
              row.action && "hover:bg-porcelain",
            )}
          >
            <span className="min-w-0">
              <span className="block truncate font-bold text-ink">{row.title}</span>
              <span className="block truncate text-sm text-espresso/58">{row.meta}</span>
            </span>
            <span className="text-sm font-bold text-bronze">{row.value}</span>
          </Component>
        );
      })}
    </div>
  );
}

function InfoLine({ label, value }) {
  return (
    <div className="rounded-[8px] border border-espresso/10 bg-porcelain px-3 py-3">
      <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-bronze">{label}</p>
      <p className="mt-1 break-words font-semibold text-ink">{value}</p>
    </div>
  );
}

function EmptyState({ title }) {
  return (
    <div className="rounded-[8px] border border-dashed border-espresso/15 bg-porcelain p-8 text-center text-sm font-semibold text-espresso/55">
      {title}
    </div>
  );
}

function EmptyTable({ colSpan, label }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-10 text-center text-sm font-semibold text-espresso/55">
        {label}
      </td>
    </tr>
  );
}

function Toast({ toast, onClose }) {
  return (
    <div className="fixed bottom-5 right-5 z-[80] max-w-sm rounded-[8px] border border-espresso/10 bg-white p-4 shadow-premium">
      <div className="flex gap-3">
        <span className={classNames("mt-0.5 grid h-7 w-7 place-items-center rounded-full", toast.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700")}>
          {toast.type === "error" ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">{toast.message}</p>
          {toast.actionLabel && (
            <button type="button" className="mt-2 text-sm font-bold text-bronze" onClick={toast.onAction}>
              {toast.actionLabel}
            </button>
          )}
        </div>
        <button type="button" className="text-espresso/45 hover:text-ink" onClick={onClose} aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ConfirmDialog({ confirm, busy, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/60 px-4">
      <div className="w-full max-w-md rounded-[8px] border border-white/15 bg-white p-5 shadow-premium">
        <h2 className="font-display text-3xl text-ink">{confirm.title}</h2>
        <p className="mt-3 text-sm leading-6 text-espresso/70">{confirm.body}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="admin-btn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className={confirm.tone === "danger" ? "admin-btn-danger" : "admin-btn-primary"}
            onClick={onConfirm}
            disabled={busy}
          >
            {confirm.actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function CommandPalette({ items, onClose, onChoose, onAddProduct }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const filtered = items.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-[95] bg-ink/65 px-4 py-16">
      <div className="mx-auto max-w-xl overflow-hidden rounded-[8px] border border-white/15 bg-white shadow-premium">
        <div className="flex items-center gap-2 border-b border-espresso/10 px-4 py-3">
          <Search className="h-5 w-5 text-bronze" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-11 flex-1 bg-transparent text-sm font-bold outline-none"
            placeholder="Search admin"
          />
          <button type="button" className="grid h-9 w-9 place-items-center rounded-[8px] hover:bg-porcelain" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          <button type="button" className="flex min-h-12 w-full items-center gap-3 rounded-[8px] px-3 text-left font-bold hover:bg-porcelain" onClick={onAddProduct}>
            <PackagePlus className="h-4 w-4 text-bronze" />
            Add Product
          </button>
          {filtered.map((item) => (
            <button key={item.key} type="button" className="flex min-h-12 w-full items-center gap-3 rounded-[8px] px-3 text-left font-bold hover:bg-porcelain" onClick={() => onChoose(item.key)}>
              <item.icon className="h-4 w-4 text-bronze" />
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
