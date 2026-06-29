import { Eye, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { formatPrice, getWhatsAppLink } from "../../lib/utils";

export default function ProductCard({ product, onViewProduct, compact = false }) {
  const [transform, setTransform] = useState("");
  const image = product.images?.[0] || "/assets/hero-bottle-gallery.png";

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 10;
    const rotateX = ((0.5 - y / rect.height) * 10);
    setTransform(
      `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`,
    );
  }

  return (
    <article
      className="group relative h-full overflow-hidden rounded-[8px] border border-white/70 bg-white/65 shadow-premium backdrop-blur-xl transition duration-300 hover:border-champagne/70"
      style={{ transform }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTransform("")}
    >
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
        {product.featured ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-ink/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne backdrop-blur">
            <Sparkles className="h-3 w-3" />
            Featured
          </span>
        ) : (
          <span />
        )}
        <span className="rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze">
          {product.availability}
        </span>
      </div>

      <div className="aspect-[4/5] overflow-hidden bg-parchment/60">
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          loading="lazy"
        />
      </div>

      <div className={compact ? "space-y-3 p-4" : "space-y-4 p-5"}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
            {product.category}
          </p>
          <h3 className="mt-2 font-display text-2xl leading-tight text-ink">
            {product.name}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-espresso/70">
          <span>{product.size}</span>
          <span className="h-1 w-1 rounded-full bg-champagne" />
          <span className="font-semibold text-espresso">
            {formatPrice(product.price)}
          </span>
        </div>

        <p className="line-clamp-3 text-sm leading-6 text-espresso/72">
          {product.shortDescription || product.description}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => onViewProduct(product)}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[8px] border border-espresso/15 bg-white px-4 text-sm font-semibold text-espresso transition hover:border-champagne hover:bg-porcelain"
          >
            <Eye className="h-4 w-4" />
            View Details
          </button>
          <a
            href={getWhatsAppLink(product.name)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-semibold text-porcelain transition hover:bg-bronze"
          >
            <MessageCircle className="h-4 w-4" />
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
