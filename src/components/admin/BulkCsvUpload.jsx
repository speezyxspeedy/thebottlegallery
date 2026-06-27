import { Upload } from "lucide-react";
import Papa from "papaparse";
import { useState } from "react";
import { normalizeImages, normalizeTags } from "../../lib/utils";

function toBoolean(value) {
  return ["true", "yes", "1", "featured"].includes(String(value).toLowerCase());
}

export default function BulkCsvUpload({ busy, categories, onImport }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  function handleFile(file) {
    setError("");
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const mappedRows = results.data
          .filter((row) => row.name)
          .map((row) => ({
            name: row.name,
            category: row.category || categories[0] || "Mandala Art",
            size: row.size || "",
            price: Number(row.price || 0),
            description: row.description || "",
            images: normalizeImages(row.images),
            tags: normalizeTags(row.tags),
            availability: row.availability === "Sold Out" ? "Sold Out" : "Available",
            featured: toBoolean(row.featured),
            festivalCollection: toBoolean(row.festivalCollection),
            createdAt: new Date().toISOString(),
          }));

        setRows(mappedRows);
      },
      error: (parseError) => setError(parseError.message),
    });
  }

  return (
    <section className="mt-8 rounded-[8px] border border-white/70 bg-white/62 p-5 shadow-premium backdrop-blur-xl sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
        <div>
          <p className="section-kicker">Bulk CSV Upload</p>
          <h2 className="font-display text-4xl text-ink">Import product rows.</h2>
          <p className="mt-4 text-sm leading-7 text-espresso/68">
            Columns: name, category, size, price, description, images, tags,
            availability, featured, festivalCollection.
          </p>
          <label className="mt-6 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-bronze/35 bg-white/65 p-6 text-center transition hover:bg-white">
            <Upload className="h-8 w-8 text-bronze" />
            <span className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-espresso">
              Select CSV file
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => event.target.files?.[0] && handleFile(event.target.files[0])}
            />
          </label>
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </div>

        <div className="overflow-hidden rounded-[8px] border border-espresso/10 bg-white">
          <div className="max-h-[420px] overflow-auto">
            {rows.map((row, index) => (
              <div
                key={`${row.name}-${index}`}
                className="grid gap-1 border-b border-espresso/10 p-4 last:border-b-0"
              >
                <p className="font-display text-xl text-ink">{row.name}</p>
                <p className="text-sm text-espresso/65">
                  {row.category} | {row.size} | Rs. {row.price}
                </p>
              </div>
            ))}
            {!rows.length && (
              <div className="p-8 text-center text-sm text-espresso/55">
                CSV preview will appear here.
              </div>
            )}
          </div>
          <div className="border-t border-espresso/10 p-4">
            <button
              type="button"
              disabled={busy || !rows.length}
              onClick={() => onImport(rows)}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-[8px] bg-ink px-5 text-sm font-bold uppercase tracking-[0.14em] text-porcelain transition hover:bg-bronze disabled:opacity-50"
            >
              {busy ? "Importing..." : `Import ${rows.length} Products`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
