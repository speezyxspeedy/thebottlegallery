import {
  BarChart3,
  Boxes,
  LogOut,
  PackagePlus,
  Search,
  Tags,
  Upload,
} from "lucide-react";
import { useMemo, useState } from "react";
import { productMatches } from "../../lib/utils";
import AdminLogin from "./AdminLogin";
import BulkCsvUpload from "./BulkCsvUpload";
import ProductForm from "./ProductForm";
import ProductRow from "./ProductRow";

export default function AdminDashboard({
  products,
  categories,
  analytics,
  session,
  isSupabaseConfigured,
  onLogin,
  onLogout,
  onSaveProduct,
  onDeleteProduct,
  onUploadImages,
  onAddCategory,
  onDeleteCategory,
  onPreviewProduct,
}) {
  const [activePanel, setActivePanel] = useState("products");
  const [editingProduct, setEditingProduct] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [categoryName, setCategoryName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const categoryMatch = category === "All" || product.category === category;
        return categoryMatch && productMatches(product, query);
      }),
    [products, query, category],
  );

  if (!session) {
    return (
      <AdminLogin
        onLogin={onLogin}
        isSupabaseConfigured={isSupabaseConfigured}
      />
    );
  }

  async function runAction(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (actionError) {
      setError(actionError.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(product) {
    await runAction(async () => {
      await onSaveProduct(product);
      setEditingProduct(null);
      setActivePanel("products");
    });
  }

  async function handleAddCategory(event) {
    event.preventDefault();
    await runAction(async () => {
      await onAddCategory(categoryName);
      setCategoryName("");
    });
  }

  return (
    <main className="min-h-screen bg-boho-radial px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="section-kicker">Admin Dashboard</p>
            <h1 className="section-title">Manage The Bottle Gallery catalog.</h1>
            <p className="mt-3 text-sm text-espresso/68">
              Signed in as {session.user?.email || "admin"}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-6 rounded-[8px] border border-champagne/40 bg-white/70 p-4 text-sm leading-6 text-espresso/72 shadow-glow backdrop-blur">
            Demo mode is active. Add Supabase keys and run the SQL schema for
            production authentication, database storage, and image uploads.
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-[8px] border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <StatCard icon={Boxes} label="Total Products" value={analytics.total} />
          <StatCard icon={PackagePlus} label="Available" value={analytics.available} />
          <StatCard icon={BarChart3} label="Sold Out" value={analytics.soldOut} />
          <StatCard icon={Tags} label="Categories" value={analytics.categories} />
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto rounded-[8px] border border-white/70 bg-white/55 p-2 shadow-glow backdrop-blur">
          {[
            ["products", "Products", Boxes],
            ["editor", "Add / Edit", PackagePlus],
            ["categories", "Categories", Tags],
            ["bulk", "CSV Upload", Upload],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActivePanel(id);
                if (id === "editor") setEditingProduct(null);
              }}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[8px] px-4 text-sm font-bold uppercase tracking-[0.12em] transition ${
                activePanel === id
                  ? "bg-ink text-porcelain"
                  : "bg-white/65 text-espresso hover:bg-champagne/70"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {activePanel === "products" && (
          <section className="mt-8 rounded-[8px] border border-white/70 bg-white/62 p-4 shadow-premium backdrop-blur-xl sm:p-6">
            <div className="grid gap-3 lg:grid-cols-[1fr_220px_auto]">
              <label className="flex min-h-12 items-center gap-3 rounded-[8px] bg-white px-4">
                <Search className="h-5 w-5 text-bronze" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search products"
                  className="w-full bg-transparent text-sm font-medium outline-none"
                />
              </label>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="min-h-12 rounded-[8px] border border-espresso/10 bg-white px-4 text-sm font-semibold outline-none"
              >
                <option>All</option>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setActivePanel("editor");
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
              >
                <PackagePlus className="h-4 w-4" />
                Add Product
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-[8px] border border-espresso/10">
              {visibleProducts.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onPreview={() => onPreviewProduct(product)}
                  onEdit={() => {
                    setEditingProduct(product);
                    setActivePanel("editor");
                  }}
                  onDelete={() =>
                    runAction(() => onDeleteProduct(product.id))
                  }
                />
              ))}
              {!visibleProducts.length && (
                <div className="bg-white p-8 text-center text-sm text-espresso/60">
                  No products found.
                </div>
              )}
            </div>
          </section>
        )}

        {activePanel === "editor" && (
          <ProductForm
            key={editingProduct?.id || "new-product"}
            product={editingProduct}
            categories={categories}
            busy={busy}
            onSave={handleSave}
            onUploadImages={onUploadImages}
            onPreview={onPreviewProduct}
          />
        )}

        {activePanel === "categories" && (
          <section className="mt-8 rounded-[8px] border border-white/70 bg-white/62 p-5 shadow-premium backdrop-blur-xl sm:p-6">
            <form onSubmit={handleAddCategory} className="flex flex-col gap-3 sm:flex-row">
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="New category name"
                className="min-h-12 flex-1 rounded-[8px] border border-espresso/10 bg-white px-4 text-sm font-medium outline-none focus:border-champagne"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-12 items-center justify-center rounded-[8px] bg-ink px-5 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:opacity-50"
              >
                Add Category
              </button>
            </form>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between gap-3 rounded-[8px] border border-white/70 bg-white p-4"
                >
                  <span className="font-semibold text-ink">{item}</span>
                  <button
                    type="button"
                    onClick={() => runAction(() => onDeleteCategory(item))}
                    className="rounded-[8px] border border-espresso/10 px-3 py-2 text-xs font-bold uppercase tracking-[0.13em] text-bronze transition hover:bg-ink hover:text-porcelain"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePanel === "bulk" && (
          <BulkCsvUpload
            busy={busy}
            categories={categories}
            onImport={(rows) =>
              runAction(async () => {
                for (const row of rows) {
                  await onSaveProduct(row);
                }
                setActivePanel("products");
              })
            }
          />
        )}
      </div>
    </main>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[8px] border border-white/70 bg-white/62 p-5 shadow-glow backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-champagne">
          <Icon className="h-5 w-5" />
        </span>
        <p className="font-display text-4xl text-ink">{value}</p>
      </div>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-bronze">
        {label}
      </p>
    </div>
  );
}
