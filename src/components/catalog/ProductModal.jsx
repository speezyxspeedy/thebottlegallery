import { MessageCircle, Ruler, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice, getWhatsAppLink } from "../../lib/utils";

export default function ProductModal({ product, onClose }) {
  const [activeImage, setActiveImage] = useState(product.images?.[0]);
  const images = product.images?.length
    ? product.images
    : ["/assets/hero-bottle-gallery.png"];

  useEffect(() => {
    setActiveImage(images[0]);
  }, [product.id]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-ink/72 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-[8px] border border-white/35 bg-porcelain shadow-premium">
        <div className="grid gap-0 lg:grid-cols-[1.05fr_.95fr]">
          <div className="bg-ink p-3">
            <div className="aspect-[4/5] overflow-hidden rounded-[8px] bg-parchment">
              <img
                src={activeImage || images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {images.map((image) => (
                  <button
                    type="button"
                    key={image}
                    onClick={() => setActiveImage(image)}
                    className="aspect-square overflow-hidden rounded-[8px] border border-white/20"
                  >
                    <img
                      src={image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative p-6 sm:p-8 lg:p-10">
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/10 bg-white text-espresso transition hover:bg-ink hover:text-porcelain"
              aria-label="Close product details"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="pr-12 text-xs font-bold uppercase tracking-[0.26em] text-bronze">
              {product.category}
            </p>
            <h2 className="mt-3 max-w-xl font-display text-4xl leading-tight text-ink sm:text-5xl">
              {product.name}
            </h2>
            <p className="mt-4 text-3xl font-semibold text-bronze">
              {formatPrice(product.price)}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <InfoPill icon={Ruler} label="Size" value={product.size} />
              <InfoPill icon={Tag} label="Availability" value={product.availability} />
            </div>

            <p className="mt-7 text-base leading-8 text-espresso/75">
              {product.description}
            </p>

            {product.tags?.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-champagne/40 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-bronze"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <a
              href={getWhatsAppLink(product.name)}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze sm:w-auto"
            >
              <MessageCircle className="h-5 w-5" />
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoPill({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[8px] border border-white/70 bg-white/65 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-bronze">
        <Icon className="h-4 w-4" />
        {label}
      </div>
      <p className="mt-2 font-semibold text-ink">{value || "Custom"}</p>
    </div>
  );
}
