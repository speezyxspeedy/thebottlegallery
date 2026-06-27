import { ImagePlus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export default function ImageDropzone({ files, onFilesChange }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const previews = useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [files],
  );

  useEffect(
    () => () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    },
    [previews],
  );

  function addFiles(nextFiles) {
    onFilesChange([...files, ...Array.from(nextFiles || [])]);
  }

  function removeFile(file) {
    onFilesChange(files.filter((item) => item !== file));
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={`flex min-h-44 w-full flex-col items-center justify-center rounded-[8px] border border-dashed p-6 text-center transition ${
          dragging
            ? "border-champagne bg-champagne/20"
            : "border-bronze/35 bg-white/62 hover:bg-white"
        }`}
      >
        <ImagePlus className="h-8 w-8 text-bronze" />
        <span className="mt-3 text-sm font-bold uppercase tracking-[0.14em] text-espresso">
          Drag and drop images
        </span>
        <span className="mt-1 text-xs text-espresso/55">or click to browse</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(event) => addFiles(event.target.files)}
      />

      {previews.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {previews.map(({ file, url }) => (
            <div key={`${file.name}-${file.size}`} className="relative aspect-square">
              <img
                src={url}
                alt={file.name}
                className="h-full w-full rounded-[8px] object-cover"
              />
              <button
                type="button"
                onClick={() => removeFile(file)}
                className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-ink text-porcelain"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
