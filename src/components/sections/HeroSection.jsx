import { ArrowRight, MessageCircle } from "lucide-react";
import { getWhatsAppLink } from "../../lib/utils";

export default function HeroSection() {
  return (
    <section className="relative min-h-[88svh] overflow-hidden bg-ink pt-16 text-porcelain">
      <img
        src="/assets/hero-bottle-gallery.png"
        alt="Handmade bottle, mandala, mirror, and MDF decor arrangement"
        className="absolute inset-0 h-full w-full object-cover opacity-[.78]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,12,10,.88),rgba(15,12,10,.54)_44%,rgba(15,12,10,.18)),linear-gradient(0deg,rgba(15,12,10,.84),transparent_42%)]" />
      <div className="relative mx-auto flex min-h-[calc(88svh-4rem)] max-w-7xl items-end px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.36em] text-champagne">
            Handmade boho luxury decor
          </p>
          <h1 className="mt-5 font-display text-6xl leading-[0.95] text-white sm:text-7xl lg:text-8xl">
            The Bottle Gallery
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-porcelain/82 sm:text-xl">
            Mandala bottles, mirror art, MDF pieces, wall decor, and festive handmade
            accents crafted for warm homes and memorable gifts.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#catalog"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-champagne px-6 text-sm font-bold uppercase tracking-[0.15em] text-ink transition hover:bg-porcelain"
            >
              Explore Catalog
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={getWhatsAppLink("a custom handmade decor piece")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-white/35 bg-white/12 px-6 text-sm font-bold uppercase tracking-[0.15em] text-white backdrop-blur transition hover:bg-white hover:text-ink"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
