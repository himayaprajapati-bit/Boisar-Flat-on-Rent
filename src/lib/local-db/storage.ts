import fs from "node:fs";
import path from "node:path";
import { signStorageUrlParams } from "./crypto";

const PUBLIC_UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
const PRIVATE_STORAGE_DIR = path.join(
  process.cwd(),
  ".local-data",
  "private-storage"
);

function sanitizeRelativePath(storagePath: string): string {
  const normalized = storagePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = normalized.split("/").filter((seg) => seg && seg !== "." && seg !== "..");
  return parts.join("/");
}

export function getPrivateFileAbsolutePath(
  bucket: string,
  storagePath: string
): string | null {
  const cleanBucket = bucket.replace(/[^a-z0-9_-]/gi, "");
  const cleanRel = sanitizeRelativePath(storagePath);
  if (!cleanBucket || !cleanRel) return null;
  const root = path.resolve(PRIVATE_STORAGE_DIR, cleanBucket);
  const target = path.resolve(root, cleanRel);
  if (!target.startsWith(root + path.sep) && target !== root) {
    return null;
  }
  return target;
}

export function createLocalStorageClient() {
  return {
    from(bucket: string) {
      return {
        async upload(
          storagePath: string,
          data: Buffer | Uint8Array | ArrayBuffer,
          options?: { contentType?: string; upsert?: boolean }
        ): Promise<{ data: { path: string } | null; error: { message: string } | null }> {
          void options;
          try {
            const cleanRel = sanitizeRelativePath(storagePath);
            if (!cleanRel) {
              return { data: null, error: { message: "Invalid storage path." } };
            }

            const buffer =
              data instanceof Buffer
                ? data
                : data instanceof Uint8Array
                ? Buffer.from(data)
                : Buffer.from(data);

            if (bucket === "property-public") {
              const target = path.resolve(PUBLIC_UPLOADS_DIR, cleanRel);
              if (!target.startsWith(path.resolve(PUBLIC_UPLOADS_DIR) + path.sep)) {
                return { data: null, error: { message: "Invalid public upload path." } };
              }
              fs.mkdirSync(path.dirname(target), { recursive: true });
              fs.writeFileSync(target, buffer);
            } else {
              const target = getPrivateFileAbsolutePath(bucket, cleanRel);
              if (!target) {
                return { data: null, error: { message: "Invalid private upload path." } };
              }
              fs.mkdirSync(path.dirname(target), { recursive: true });
              fs.writeFileSync(target, buffer);
            }

            return { data: { path: cleanRel }, error: null };
          } catch (err) {
            return {
              data: null,
              error: {
                message: err instanceof Error ? err.message : "Local upload failed",
              },
            };
          }
        },

        getPublicUrl(storagePath: string): { data: { publicUrl: string } } {
          const cleanRel = sanitizeRelativePath(storagePath);
          return {
            data: {
              publicUrl: bucket === "property-public" ? `/uploads/${cleanRel}` : "",
            },
          };
        },

        async createSignedUrl(
          storagePath: string,
          expiresInSeconds = 300
        ): Promise<{
          data: { signedUrl: string } | null;
          error: { message: string } | null;
        }> {
          const cleanRel = sanitizeRelativePath(storagePath);
          const abs = getPrivateFileAbsolutePath(bucket, cleanRel);
          if (!abs || !fs.existsSync(abs)) {
            return {
              data: null,
              error: { message: "Uploaded file not found in local storage." },
            };
          }
          const { exp, sig } = signStorageUrlParams(
            bucket,
            cleanRel,
            expiresInSeconds
          );
          const params = new URLSearchParams({
            bucket,
            path: cleanRel,
            exp: String(exp),
            sig,
          });
          return {
            data: { signedUrl: `/api/storage/file?${params.toString()}` },
            error: null,
          };
        },
      };
    },
  };
}
