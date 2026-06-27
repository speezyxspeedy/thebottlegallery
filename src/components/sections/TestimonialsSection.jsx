const testimonials = [
  {
    quote:
      "The bottle art looked even more beautiful in person. It became the first thing guests noticed.",
    name: "Riya S.",
  },
  {
    quote:
      "Premium finish, thoughtful colors, and packed with so much care. Perfect handmade gifting.",
    name: "Ankita M.",
  },
  {
    quote:
      "The mandala piece added warmth to our living room without looking loud. Really elegant.",
    name: "Neha P.",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="scroll-reveal bg-ink py-20 text-porcelain sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="section-kicker text-champagne">Testimonials</p>
          <h2 className="section-title text-white">Loved for detail and warmth.</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.name}
              className="rounded-[8px] border border-white/10 bg-white/[0.08] p-6 backdrop-blur"
            >
              <blockquote className="text-base leading-8 text-porcelain/78">
                "{item.quote}"
              </blockquote>
              <figcaption className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-champagne">
                {item.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
