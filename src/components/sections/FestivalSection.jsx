import { Gift } from "lucide-react";
import ProductCard from "../catalog/ProductCard";

export default function FestivalSection({ products, onViewProduct }) {
  const festivalProducts = products.filter(
    (product) =>
      product.festivalCollection || product.category === "Festival Collection",
  );

  return (
    <section id="festival" className="scroll-reveal bg-porcelain py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[8px] border border-champagne/25 bg-ink text-porcelain shadow-premium">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[.8fr_1.2fr] lg:p-10">
            <div className="flex flex-col justify-between gap-8">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-champagne text-ink">
                  <Gift className="h-5 w-5" />
                </div>
                <p className="mt-6 text-sm font-bold uppercase tracking-[0.3em] text-champagne">
                  Festival Collection
                </p>
                <h2 className="mt-3 font-display text-4xl leading-tight text-white sm:text-5xl">
                  Gift-ready handmade decor for celebrations.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-porcelain/72">
                Diwali, housewarming, weddings, pooja corners, and festive table
                styling pieces with custom options.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {festivalProducts.slice(0, 2).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewProduct={onViewProduct}
                  compact
                />
              ))}
              {!festivalProducts.length && (
                <div className="rounded-[8px] border border-white/10 bg-white/10 p-8 text-sm text-porcelain/70">
                  Add festive pieces from the admin dashboard and they will appear here.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
