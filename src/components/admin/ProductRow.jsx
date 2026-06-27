import { Edit3, Eye, Trash2 } from "lucide-react";
import { formatPrice } from "../../lib/utils";

export default function ProductRow({ product, onPreview, onEdit, onDelete }) {
  return (
    <div className="grid gap-4 border-b border-espresso/10 bg-white p-4 last:border-b-0 md:grid-cols-[72px_1fr_auto] md:items-center">
      <img
        src={product.images?.[0] || "/assets/hero-bottle-gallery.png"}
        alt={product.name}
        className="h-20 w-20 rounded-[8px] object-cover"
      />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-2xl text-ink">{product.name}</h3>
          {product.featured && <Badge>Featured</Badge>}
          {product.festivalCollection && <Badge>Festival</Badge>}
        </div>
        <p className="mt-1 text-sm text-espresso/65">
          {product.category} | {product.size} | {formatPrice(product.price)} |{" "}
          {product.availability}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <ActionButton icon={Eye} label="Preview" onClick={onPreview} />
        <ActionButton icon={Edit3} label="Edit" onClick={onEdit} />
        <ActionButton icon={Trash2} label="Delete" onClick={onDelete} danger />
      </div>
    </div>
  );
}

function Badge({ children }) {
  return (
    <span className="rounded-full bg-champagne/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-bronze">
      {children}
    </span>
  );
}

function ActionButton({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-10 items-center gap-2 rounded-[8px] border px-3 text-xs font-bold uppercase tracking-[0.12em] transition ${
        danger
          ? "border-red-200 text-red-700 hover:bg-red-50"
          : "border-espresso/10 text-espresso hover:bg-ink hover:text-porcelain"
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
