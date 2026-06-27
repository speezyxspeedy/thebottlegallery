export default function AboutSection({ analytics }) {
  return (
    <section className="scroll-reveal bg-porcelain py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.95fr_1.05fr] lg:px-8">
        <div>
          <p className="section-kicker">About The Bottle Gallery</p>
          <h2 className="section-title">
            Handmade decor with patience, pattern, and personality.
          </h2>
        </div>
        <div className="space-y-7 text-base leading-8 text-espresso/75">
          <p>
            The Bottle Gallery creates warm, artistic pieces for homes that prefer
            handmade character over mass-produced sameness. Each bottle, mandala,
            mirror, MDF panel, and festive accent is imagined as a small gallery piece.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Products" value={analytics.total} />
            <Metric label="Available" value={analytics.available} />
            <Metric label="Categories" value={analytics.categories} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-[8px] border border-white/70 bg-white/60 p-5 shadow-glow backdrop-blur">
      <p className="font-display text-4xl text-ink">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-bronze">
        {label}
      </p>
    </div>
  );
}
