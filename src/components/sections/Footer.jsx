import { Instagram, LockKeyhole } from "lucide-react";

export default function Footer({ onAdmin }) {
  return (
    <footer className="border-t border-espresso/10 bg-ink py-10 text-porcelain">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-display text-3xl text-white">The Bottle Gallery</p>
          <p className="mt-1 text-sm text-porcelain/62">
            Handmade mandala art, bottle art, mirror art, MDF art, and wall decor.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://instagram.com/thebottlegallery"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-[8px] border border-white/15 px-4 text-sm font-semibold text-porcelain transition hover:bg-white hover:text-ink"
          >
            <Instagram className="h-4 w-4" />
            Instagram
          </a>
          <button
            type="button"
            onClick={onAdmin}
            className="inline-flex min-h-11 items-center gap-2 rounded-[8px] border border-white/15 px-4 text-sm font-semibold text-porcelain transition hover:bg-white hover:text-ink"
          >
            <LockKeyhole className="h-4 w-4" />
            Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
