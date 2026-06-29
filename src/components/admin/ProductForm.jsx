import { Eye, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { normalizeTags } from "../../lib/utils";
import ProductCard from "../catalog/ProductCard";
import ImageDropzone from "./ImageDropzone";

const blankProduct = {
  name: "",
  category: "Custom Paintings",
  size: "",
  price: "",
  shortDescription: "",
  description: "",
  images: [],
  tags: [],
  availability: "Active",
  featured: false,
  festivalCollection: false,
};

export default function ProductForm({
  product,
  categories,
  busy,
  onSave,
  onUploadImages,
  onPreview,
}) {
  const [form, setForm] = useState(product || blankProduct);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const filePreviewImages = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  useEffect(
    () => () => {
      filePreviewImages.forEach((url) => URL.revokeObjectURL(url));
    },
    [filePreviewImages],
  );

  const previewProduct = useMemo(
    () => ({
      ...blankProduct,
      ...form,
      id: form.id || "preview",
      name: form.name || "Product Name",
      category: form.category || categories[0] || "Custom Paintings",
      size: form.size || "Custom size",
      price: Number(form.price || 0),
      shortDescription:
        form.shortDescription ||
        "A short teaser describing this beautiful handmade art piece.",
      description:
        form.description ||
        "Preview your handmade decor description before publishing.",
      tags: normalizeTags(form.tags),
      images: [...(form.images || []), ...filePreviewImages],
    }),
    [form, categories, filePreviewImages],
  );

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setUploading(true);
    try {
      const uploadedImages = await onUploadImages(files);
      await onSave({
        ...form,
        id: form.id,
        price: Number(form.price || 0),
        tags: normalizeTags(form.tags),
        images: [...(form.images || []), ...uploadedImages],
      });
      setFiles([]);
    } finally {
      setUploading(false);
    }
  }

  function removeImage(image) {
    setForm((current) => ({
      ...current,
      images: (current.images || []).filter((item) => item !== image),
    }));
  }

  function setMainImage(image) {
    setForm((current) => {
      const rest = (current.images || []).filter((item) => item !== image);
      return { ...current, images: [image, ...rest] };
    });
  }

  return (
    <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <form
        onSubmit={handleSubmit}
        className="rounded-[8px] border border-white/70 bg-white/62 p-5 shadow-premium backdrop-blur-xl sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="form-label">Product Name</span>
            <input
              className="form-input"
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              required
            />
          </label>
          <label>
            <span className="form-label">Category</span>
            <select
              className="form-input"
              value={form.category}
              onChange={(event) => updateField("category", event.target.value)}
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="form-label">Size</span>
            <input
              className="form-input"
              value={form.size}
              onChange={(event) => updateField("size", event.target.value)}
              placeholder="12 inch round"
            />
          </label>
          <label>
            <span className="form-label">Price</span>
            <input
              className="form-input"
              type="number"
              min="0"
              value={form.price}
              onChange={(event) => updateField("price", event.target.value)}
              required
            />
          </label>
        </div>

        <label className="mt-4 block">
          <span className="form-label">Short Description</span>
          <textarea
            className="form-input min-h-20 resize-y py-3"
            value={form.shortDescription}
            onChange={(event) => updateField("shortDescription", event.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="form-label">Full Description</span>
          <textarea
            className="form-input min-h-32 resize-y py-3"
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="form-label">Tags</span>
          <input
            className="form-input"
            value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags}
            onChange={(event) => updateField("tags", event.target.value)}
            placeholder="mandala, gold, gifting"
          />
        </label>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="form-label">Status</span>
            <select
              className="form-input"
              value={form.availability}
              onChange={(event) => updateField("availability", event.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Sold Out">Sold Out</option>
            </select>
          </label>
          <div className="grid content-end gap-3 rounded-[8px] border border-white/70 bg-white/55 p-4">
            <label className="flex items-center gap-3 text-sm font-semibold text-espresso">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(event) => updateField("featured", event.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Featured product
            </label>
            <label className="flex items-center gap-3 text-sm font-semibold text-espresso">
              <input
                type="checkbox"
                checked={Boolean(form.festivalCollection)}
                onChange={(event) =>
                  updateField("festivalCollection", event.target.checked)
                }
                className="h-4 w-4 accent-ink"
              />
              Festival collection
            </label>
          </div>
        </div>

        <div className="mt-5">
          <ImageDropzone files={files} onFilesChange={setFiles} />
        </div>

        {form.images?.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {form.images.map((image, index) => (
              <div key={image} className="relative aspect-square overflow-hidden rounded-[8px]">
                <img src={image} alt="" className="h-full w-full object-cover" />
                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() => setMainImage(image)}
                    className="absolute left-1 top-1 rounded-full bg-champagne px-2 py-1 text-[10px] font-bold text-ink"
                  >
                    Set Main
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(image)}
                  className="absolute right-1 top-1 rounded-full bg-ink px-2 py-1 text-[10px] font-bold text-porcelain"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onPreview(previewProduct)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] border border-espresso/10 bg-white px-5 text-sm font-bold uppercase tracking-[0.14em] text-espresso transition hover:bg-porcelain"
          >
            <Eye className="h-4 w-4" />
            Preview
          </button>
          <button
            type="submit"
            disabled={busy || uploading}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[8px] bg-ink px-5 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {busy || uploading ? "Saving..." : "Publish Product"}
          </button>
        </div>
      </form>

      <aside className="rounded-[8px] border border-white/70 bg-white/52 p-5 shadow-premium backdrop-blur-xl sm:p-6">
        <p className="section-kicker">Live Preview</p>
        <div className="mt-5 max-w-sm">
          <ProductCard product={previewProduct} onViewProduct={onPreview} />
        </div>
      </aside>
    </section>
  );
}
