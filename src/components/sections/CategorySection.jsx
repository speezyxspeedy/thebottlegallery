import { ArrowRight } from "lucide-react";

export default function CategorySection({ categories, products, onExplore }) {
  return (
    <section className="scroll-reveal bg-ink py-20 text-porcelain sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker text-champagne">Product Categories</p>
            <h2 className="section-title text-white">A curated handmade world.</h2>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-[8px] border border-white/20 px-4 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:bg-white hover:text-ink"
          >
            Browse All
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const count = products.filter((product) => product.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={onExplore}
                className="group min-h-40 overflow-hidden rounded-[8px] border border-white/10 bg-white/[0.07] p-6 text-left backdrop-blur transition hover:-translate-y-1 hover:border-champagne/70 hover:bg-white/[0.12]"
              >
                <div className="flex h-full flex-col justify-between gap-5">
                  <div>
                    <span className="inline-block h-1.5 w-14 rounded-full bg-champagne transition group-hover:w-20" />
                    <h3 className="mt-5 font-display text-3xl text-white">
                      {category}
                    </h3>
                  </div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-champagne/90">
                    {count || "New"} pieces
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
