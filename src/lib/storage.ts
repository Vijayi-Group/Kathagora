import "server-only";

export type StorageMode = "blob" | "local";

/** Vercel Blob when a store is connected, otherwise ./public/uploads (local dev only). */
export function getStorageMode(): StorageMode {
  return process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local";
}

export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
