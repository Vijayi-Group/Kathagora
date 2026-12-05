"use client";

import { upload } from "@vercel/blob/client";

export type StorageMode = "blob" | "local";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAX_BYTES = 15 * 1024 * 1024;

export const IMAGE_ACCEPT = ACCEPTED.join(",");

export function validateImage(file: File): string | null {
  if (!ACCEPTED.includes(file.type)) return "Please choose a JPG, PNG, WebP, AVIF or GIF image.";
  if (file.size > MAX_BYTES) return "Images must be under 15 MB.";
  return null;
}

function cleanName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "image";
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "jpg";
  return `${base}.${ext}`;
}

/** Uploads an image and resolves to its public URL. */
export async function uploadImage(
  file: File,
  mode: StorageMode,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const invalid = validateImage(file);
  if (invalid) throw new Error(invalid);

  if (mode === "blob") {
    const blob = await upload(`stories/${cleanName(file.name)}`, file, {
      access: "public",
      handleUploadUrl: "/api/upload",
      contentType: file.type,
      multipart: file.size > 5 * 1024 * 1024,
      onUploadProgress: ({ percentage }) => onProgress?.(percentage),
    });
    return blob.url;
  }

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const body = new FormData();
    body.append("file", file);
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as { url?: string; error?: string };
        if (xhr.status >= 200 && xhr.status < 300 && json.url) resolve(json.url);
        else reject(new Error(json.error ?? "Upload failed"));
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(body);
  });
}
