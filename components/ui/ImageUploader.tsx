"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { ProgressState } from "@/hooks/useOcrResults";

interface ImageUploaderProps {
  onFile?: (file: File) => void;
  onMultiple?: (files: File[]) => void;
  multiple?: boolean;
  maxFiles?: number;
  loading?: boolean;
  progress?: ProgressState | null;
  label?: string;
  sublabel?: string;
}

export function ImageUploader({
  onFile,
  onMultiple,
  multiple = false,
  maxFiles = 38,
  loading = false,
  progress = null,
  label = "Appuyer pour uploader",
  sublabel = "JPG, PNG, WEBP",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [count, setCount] = useState(0);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, maxFiles);
    if (!files.length) return;

    // Previews
    const urls = files.slice(0, 4).map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    setCount(files.length);

    if (multiple && onMultiple) {
      onMultiple(files);
    } else if (onFile) {
      onFile(files[0]);
    }

    // Reset input pour permettre re-sélection
    e.target.value = "";
  }

  const pct = progress
    ? Math.round((progress.current / progress.total) * 100)
    : 0;

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border-bright min-h-[160px] cursor-pointer transition-all hover:border-accent-green/60 hover:bg-accent-green/5",
        loading && "pointer-events-none",
      )}
      onClick={() => !loading && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />

      {/* État : chargement avec progression */}
      {loading && progress && (
        <div className="flex flex-col items-center gap-3 px-6 py-8 w-full">
          <span className="w-10 h-10 border-2 border-accent-green border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-white">{progress.label}</p>
          <div className="w-full bg-bg rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-accent-green rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-white/40">
            {progress.current} / {progress.total} photos traitées
          </p>
        </div>
      )}

      {/* État : chargement simple */}
      {loading && !progress && (
        <div className="flex flex-col items-center gap-3 px-6 py-8">
          <span className="w-10 h-10 border-2 border-accent-green border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-white/60">Analyse en cours…</p>
        </div>
      )}

      {/* État : aperçu après sélection */}
      {!loading && previews.length > 0 && (
        <div className="w-full p-3">
          <div className="grid grid-cols-2 gap-2 mb-2">
            {previews.map((url, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={url}
                alt={`Photo ${i + 1}`}
                className="w-full h-24 object-cover rounded-xl"
              />
            ))}
          </div>
          {count > 4 && (
            <p className="text-xs text-white/40 text-center">
              + {count - 4} autres photos sélectionnées
            </p>
          )}
          <p className="text-xs text-accent-green text-center mt-2 font-medium">
            ✓ {count} photo{count > 1 ? "s" : ""} — Appuyer pour changer
          </p>
        </div>
      )}

      {/* État : vide */}
      {!loading && previews.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
          <div className="w-12 h-12 rounded-full bg-bg-elevated flex items-center justify-center">
            <svg
              className="w-6 h-6 text-accent-green"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <p className="text-sm font-medium text-white">{label}</p>
          <p className="text-xs text-white/40">{sublabel}</p>
        </div>
      )}
    </div>
  );
}
