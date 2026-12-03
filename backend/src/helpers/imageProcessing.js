import sharp from "sharp";
import { IMAGE_UPLOAD } from "../config/storage.js";
import { AppError } from "./AppError.js";

// Redimensiona e converte a foto para WebP, gerando a versão grande (galeria)
// e a miniatura (cards). Corrige a orientação EXIF e remove metadados.
export async function processPropertyImage(buffer) {
  let image;
  try {
    image = sharp(buffer, { failOn: "error" }).rotate();
    await image.metadata();
  } catch {
    throw AppError.badRequest("Arquivo de imagem inválido ou corrompido.");
  }

  const { data: full, info } = await image
    .clone()
    .resize({ width: IMAGE_UPLOAD.fullWidth, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });

  const thumb = await image
    .clone()
    .resize({ width: IMAGE_UPLOAD.thumbWidth, withoutEnlargement: true })
    .webp({ quality: 72 })
    .toBuffer();

  return { full, thumb, width: info.width, height: info.height };
}
