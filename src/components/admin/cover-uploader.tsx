"use client";

import { AnimatePresence, motion } from "motion/react";
import { ImagePlus, Link2, RefreshCw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { CoverImage } from "@/components/ui/cover-image";
import { inputClasses } from "@/components/ui/fields";
import { IMAGE_ACCEPT, uploadImage, validateImage, type StorageMode } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

function ProgressRing({ value }: { value: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 52 52" className="size-14 -rotate-90">
      <circle cx="26" cy="26" r={r} fill="none" stroke="var(--line-strong)" strokeWidth="3" />
      <motion.circle
        cx="26"
        cy="26"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        animate={{ strokeDashoffset: c - (value / 100) * c }}
        transition={{ duration: 0.3 }}
      />
    </svg>
  );
}

export function CoverUploader({
  value,
  onChange,
  storageMode,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  storageMode: StorageMode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [urlMode, setUrlMode] = useState(false);
  const [url, setUrl] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const invalid = validateImage(file);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    const local = URL.createObjectURL(file);
    setPreview(local);
    setProgress(0);
    try {
      const uploaded = await uploadImage(file, storageMode, setProgress);
      onChange(uploaded);
      toast.success("Cover image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setProgress(null);
      setPreview(null);
      URL.revokeObjectURL(local);
    }
  }

  const shown = preview ?? value;

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "group relative aspect-[16/10] overflow-hidden rounded-2xl border transition-all duration-300",
          shown ? "border-line" : "border-dashed border-line-strong",
          dragging && "scale-[1.02] border-accent bg-accent-soft",
        )}
      >
        {shown ? (
          <>
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <CoverImage src={shown} alt="Cover" sizes="340px" />
            )}
            <AnimatePresence>
              {progress === null && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-black/60 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100"
                >
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-medium text-black backdrop-blur hover:bg-white"
                  >
                    <RefreshCw className="size-3.5" /> Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange(null)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-black/60 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-danger"
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center transition-colors hover:bg-accent-soft"
          >
            <motion.span
              animate={dragging ? { y: -4, scale: 1.1 } : { y: 0, scale: 1 }}
              className="grid size-12 place-items-center rounded-2xl bg-surface text-accent transition-transform duration-500 group-hover:-translate-y-1"
            >
              <ImagePlus className="size-5" />
            </motion.span>
            <span className="text-sm font-medium text-ink">{dragging ? "Drop it here" : "Add a cover image"}</span>
            <span className="text-xs text-muted">Drag & drop or click · up to 15 MB</span>
          </button>
        )}

        <AnimatePresence>
          {progress !== null && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 grid place-items-center bg-black/50 backdrop-blur-sm"
            >
              <div className="relative grid place-items-center">
                <ProgressRing value={progress} />
                <span className="absolute text-xs font-semibold text-white tabular-nums">{Math.round(progress)}%</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {urlMode ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^https?:\/\//i.test(url.trim())) {
              toast.error("Paste a full image URL starting with https://");
              return;
            }
            onChange(url.trim());
            setUrl("");
            setUrlMode(false);
          }}
          className="flex gap-2"
        >
          <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" className={inputClasses} />
          <button type="submit" className="rounded-xl bg-accent px-3 text-xs font-semibold text-accent-ink">Use</button>
        </form>
      ) : (
        <button type="button" onClick={() => setUrlMode(true)} className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-accent">
          <Link2 className="size-3.5" /> Use an image URL instead
        </button>
      )}
    </div>
  );
}
