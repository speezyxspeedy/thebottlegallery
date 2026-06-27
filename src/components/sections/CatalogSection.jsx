import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { productMatches } from "../../lib/utils";
import ProductCard from "../catalog/ProductCard";

export default function CatalogSection({ products, categories, onViewProduct }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const byCategory =
          activeCategory === "All" || product.category === activeCategory;
        return byCategory && productMatches(product, query);
      }),
    [products, query, activeCategory],
  );

  return (
    <section id="catalog" className="scroll-reveal bg-boho-radial py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <div>
            <p className="section-kicker">Full Catalog</p>
            <h2 className="section-title">Search, filter, and enquire instantly.</h2>
          </div>
          <div className="rounded-[8px] border border-white/70 bg-white/58 p-3 shadow-glow backdrop-blur-xl">
            <label className="flex min-h-12 items-center gap-3 rounded-[8px] bg-white px-4">
              <Search className="h-5 w-5 text-bronze" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search mandala, bottle, mirror, gift..."
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-espresso/45"
              />
            </label>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {["All", ...categories].map((category) => (
                <button
                  type="button"
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition ${
                    activeCategory === category
                      ? "bg-ink text-porcelain"
                      : "bg-white/75 text-bronze hover:bg-champagne hover:text-ink"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredProducts.length ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewProduct={onViewProduct}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-[8px] border border-dashed border-bronze/35 bg-white/55 p-10 text-center text-espresso/70">
            No pieces match this search yet.
          </div>
        )}
      </div>
    </section>
  );
}
