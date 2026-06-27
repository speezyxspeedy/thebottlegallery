import ProductCard from "../catalog/ProductCard";

export default function FeaturedSection({ products, onViewProduct }) {
  const featured = products.filter((product) => product.featured).slice(0, 4);

  if (!featured.length) return null;

  return (
    <section id="featured" className="scroll-reveal bg-porcelain py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker">Featured Pieces</p>
            <h2 className="section-title">Handpicked for a warm, artistic home.</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-espresso/70">
            Signature pieces with hand-painted detail, layered texture, and a premium
            gallery finish.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewProduct={onViewProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
