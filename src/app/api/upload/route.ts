import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "@/lib/auth";
import { getStorageMode, IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/storage";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";

  // ── Vercel Blob client-upload protocol (browser uploads straight to Blob) ──
  if (contentType.includes("application/json")) {
    if (getStorageMode() !== "blob") {
      return error("Vercel Blob is not configured.", 400);
    }
    try {
      const body = (await request.json()) as HandleUploadBody;
      const result = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async () => {
          if (!(await isAdmin())) throw new Error("Not authorised");
          return {
            allowedContentTypes: IMAGE_TYPES,
            maximumSizeInBytes: MAX_IMAGE_BYTES,
            addRandomSuffix: true,
            cacheControlMaxAge: 60 * 60 * 24 * 365,
          };
        },
      });
      return Response.json(result);
    } catch (e) {
      return error(e instanceof Error ? e.message : "Upload failed", 400);
    }
  }

  // ── Local development: save into ./public/uploads ──
  if (!(await isAdmin())) return error("Not authorised", 401);
  if (getStorageMode() === "blob") {
    return error("Use the Blob client upload flow.", 400);
  }
  if (process.env.VERCEL) {
    return error(
      "Image storage is not configured. In Vercel open Storage → connect a Blob store, then redeploy.",
      500,
    );
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return error("No file received.", 400);
  if (!IMAGE_TYPES.includes(file.type)) {
    return error("Please upload a JPG, PNG, WebP, AVIF or GIF image.", 415);
  }
  if (file.size > MAX_IMAGE_BYTES) return error("Images must be under 15 MB.", 413);

  const month = new Date().toISOString().slice(0, 7);
  const dir = path.join(process.cwd(), "public", "uploads", month);
  const name = `${randomUUID()}.${EXTENSIONS[file.type]}`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));

  return Response.json({ url: `/uploads/${month}/${name}` });
}
