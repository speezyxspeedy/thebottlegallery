import { LockKeyhole, Menu, Store, X } from "lucide-react";
import { useState } from "react";

const navItems = [
  ["Featured", "featured"],
  ["Catalog", "catalog"],
  ["Festival", "festival"],
  ["Lookbook", "lookbook"],
  ["Contact", "contact"],
];

export default function Header({ mode, onModeChange, isAdmin }) {
  const [open, setOpen] = useState(false);

  function goTo(id) {
    setOpen(false);
    onModeChange("site");
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/25 bg-porcelain/82 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onModeChange("site")}
          className="flex items-center gap-3 text-left"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-display text-lg text-champagne shadow-glow">
            TBG
          </span>
          <span>
            <span className="block font-display text-xl leading-none text-ink">
              The Bottle Gallery
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.25em] text-bronze">
              Handmade Decor
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map(([label, id]) => (
            <button
              key={id}
              type="button"
              onClick={() => goTo(id)}
              className="text-sm font-semibold text-espresso/72 transition hover:text-ink"
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => onModeChange("admin")}
            className="inline-flex min-h-10 items-center gap-2 rounded-[8px] border border-espresso/10 bg-white/60 px-4 text-sm font-semibold text-espresso transition hover:bg-ink hover:text-porcelain"
          >
            <LockKeyhole className="h-4 w-4" />
            {isAdmin ? "Dashboard" : "Admin"}
          </button>
          {mode === "admin" && (
            <button
              type="button"
              onClick={() => onModeChange("site")}
              className="inline-flex min-h-10 items-center gap-2 rounded-[8px] bg-ink px-4 text-sm font-semibold text-porcelain transition hover:bg-bronze"
            >
              <Store className="h-4 w-4" />
              Storefront
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-espresso/10 bg-white/65 lg:hidden"
          aria-label="Open menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/50 bg-porcelain px-4 pb-4 lg:hidden">
          <div className="grid gap-2 pt-3">
            {navItems.map(([label, id]) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(id)}
                className="rounded-[8px] px-3 py-3 text-left text-sm font-semibold text-espresso hover:bg-white"
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onModeChange("admin");
              }}
              className="rounded-[8px] bg-ink px-3 py-3 text-left text-sm font-semibold text-porcelain"
            >
              Admin Dashboard
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
