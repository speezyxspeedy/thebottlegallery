import { Instagram, Mail, MapPin, MessageCircle } from "lucide-react";
import { getWhatsAppLink } from "../../lib/utils";

export default function ContactSection() {
  return (
    <section id="contact" className="scroll-reveal bg-boho-radial py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[8px] border border-white/70 bg-white/58 p-6 shadow-premium backdrop-blur-xl sm:p-8 lg:grid-cols-[1fr_.9fr] lg:p-10">
          <div>
            <p className="section-kicker">WhatsApp Enquiry</p>
            <h2 className="section-title">
              Custom art, festive orders, and gifting pieces.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-espresso/72">
              Share the product name, preferred size, quantity, and delivery city for
              a quick handmade decor consultation.
            </p>
            <a
              href={getWhatsAppLink("a handmade decor order")}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-[8px] bg-ink px-6 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze"
            >
              <MessageCircle className="h-5 w-5" />
              Start on WhatsApp
            </a>
          </div>

          <div className="grid content-center gap-3">
            <ContactLine icon={MapPin} label="Location" value="India - handmade with care" />
            <ContactLine icon={Mail} label="Email" value="hello@thebottlegallery.in" />
            <ContactLine icon={Instagram} label="Instagram" value="@thebottlegallery" />
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactLine({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-[8px] border border-white/70 bg-white/65 p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-champagne">
        <Icon className="h-5 w-5" />
      </span>
      <span>
        <span className="block text-xs font-bold uppercase tracking-[0.18em] text-bronze">
          {label}
        </span>
        <span className="block font-semibold text-ink">{value}</span>
      </span>
    </div>
  );
}
