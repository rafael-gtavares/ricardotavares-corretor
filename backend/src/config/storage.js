import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "./env.js";

const here = path.dirname(fileURLToPath(import.meta.url));

// Pasta física dos uploads locais e caminho público por onde são servidos.
export const UPLOADS_DIR = path.resolve(env.uploadsDir || path.join(here, "..", "..", "uploads"));
export const UPLOADS_PUBLIC_PATH = "/uploads";

// Limites de upload de fotografias.
export const IMAGE_UPLOAD = Object.freeze({
  maxFileSize: 8 * 1024 * 1024, // 8 MB por arquivo
  maxFiles: 20, // por requisição
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  fullWidth: 1600,
  thumbWidth: 640,
});
