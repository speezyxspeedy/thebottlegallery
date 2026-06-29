import { Edit3, Eye, Trash2 } from "lucide-react";
import { formatPrice } from "../../lib/utils";

export default function ProductRow({ product, onPreview, onEdit, onDelete }) {
  return (
    <tr className="border-b border-espresso/10 transition-colors hover:bg-white/40">
      <td className="p-4">
        <img
          src={product.images?.[0] || "/assets/hero-bottle-gallery.png"}
          alt={product.name}
          className="h-16 w-16 rounded-[4px] object-cover shadow-sm"
        />
      </td>
      <td className="p-4 font-semibold text-ink">
        <div className="flex flex-col">
          <span>{product.name}</span>
          <div className="mt-1 flex gap-2">
            {product.featured && <Badge>Featured</Badge>}
            {product.festivalCollection && <Badge>Festival</Badge>}
          </div>
        </div>
      </td>
      <td className="p-4 text-sm text-espresso/80">{product.category}</td>
      <td className="p-4 text-sm font-medium text-ink">{formatPrice(product.price)}</td>
      <td className="p-4">
        <StatusBadge status={product.availability} />
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPreview}
            title="Preview"
            className="rounded p-2 text-espresso/60 hover:bg-white hover:text-ink"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onEdit}
            title="Edit"
            className="rounded p-2 text-espresso/60 hover:bg-white hover:text-ink"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Delete"
            className="rounded p-2 text-red-400 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function Badge({ children }) {
  return (
    <span className="rounded bg-champagne/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] text-bronze">
      {children}
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-green-100 text-green-800",
    Draft: "bg-gray-200 text-gray-800",
    "Sold Out": "bg-red-100 text-red-800",
  };
  const color = styles[status] || styles.Draft;

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      {status}
    </span>
  );
}
