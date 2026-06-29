import { Sparkles } from "lucide-react";

export default function AuthShell({ eyebrow, title, copy, children }) {
  return (
    <section className="min-h-[100svh] bg-boho-radial px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.86fr_1fr] lg:items-center">
        <div>
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-[8px] bg-ink text-champagne shadow-glow">
            <Sparkles className="h-6 w-6" />
          </span>
          <p className="section-kicker mt-7">{eyebrow}</p>
          <h1 className="mt-4 font-display text-5xl leading-tight text-ink sm:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-espresso/72">
            {copy}
          </p>
        </div>
        <div className="rounded-[8px] border border-white/70 bg-white/68 p-5 shadow-premium backdrop-blur-xl sm:p-8">
          {children}
        </div>
      </div>
    </section>
  );
}
