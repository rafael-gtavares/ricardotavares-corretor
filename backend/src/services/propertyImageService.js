import crypto from "node:crypto";
import { Property } from "../model/Property.js";
import { MAX_IMAGES_PER_PROPERTY } from "../constants/propertyEnums.js";
import { AppError } from "../helpers/AppError.js";
import { processPropertyImage } from "../helpers/imageProcessing.js";
import { removeFile, saveFile } from "./storage/storageService.js";

function sortedImages(property) {
  return [...property.images].sort((a, b) => a.order - b.order);
}

// Reaplica a ordem 0..n e garante exatamente uma imagem de capa.
function normalizeImages(property) {
  const images = sortedImages(property);
  images.forEach((img, index) => {
    img.order = index;
  });
  if (images.length && !images.some((img) => img.isCover)) images[0].isCover = true;
}

async function loadProperty(id) {
  const property = await Property.findById(id);
  if (!property) throw AppError.notFound("Imóvel não encontrado.");
  return property;
}

async function safeRemove(storageKey, provider) {
  try {
    await removeFile(storageKey, provider);
  } catch (err) {
    console.error(`[storage] Falha ao remover ${provider}:${storageKey}: ${err.message}`);
  }
}

async function removeImageFiles(image) {
  await safeRemove(image.storageKey, image.provider);
  await safeRemove(image.thumbStorageKey, image.provider);
}

// Processa e grava um arquivo de foto; retorna o subdocumento de imagem.
export async function storePropertyImage(propertyId, buffer) {
  const { full, thumb, width, height } = await processPropertyImage(buffer);
  const name = crypto.randomUUID();
  const folder = `properties/${propertyId}`;
  const saved = await saveFile(full, { key: `${folder}/${name}.webp`, contentType: "image/webp" });
  const savedThumb = await saveFile(thumb, { key: `${folder}/${name}-thumb.webp`, contentType: "image/webp" });
  return {
    url: saved.url,
    thumbUrl: savedThumb.url,
    storageKey: saved.storageKey,
    thumbStorageKey: savedThumb.storageKey,
    provider: saved.provider,
    width,
    height,
  };
}

export async function addPropertyImages(propertyId, files = []) {
  if (!files.length) throw AppError.badRequest("Envie ao menos uma imagem.");
  const property = await loadProperty(propertyId);
  if (property.images.length + files.length > MAX_IMAGES_PER_PROPERTY) {
    throw AppError.badRequest(`Cada imóvel aceita no máximo ${MAX_IMAGES_PER_PROPERTY} fotos.`);
  }

  const stored = [];
  try {
    for (const file of files) {
      stored.push(await storePropertyImage(property._id, file.buffer));
    }
  } catch (err) {
    // Desfaz os arquivos já gravados neste lote.
    await Promise.all(stored.map(removeImageFiles));
    throw err;
  }

  let nextOrder = property.images.length;
  for (const image of stored) property.images.push({ ...image, order: nextOrder++, isCover: false });
  normalizeImages(property);
  await property.save();
  return sortedImages(property);
}

export async function removePropertyImage(propertyId, imageId) {
  const property = await loadProperty(propertyId);
  const image = property.images.id(imageId);
  if (!image) throw AppError.notFound("Imagem não encontrada.");

  const removed = image.toObject();
  image.deleteOne();
  normalizeImages(property);
  await property.save();
  await removeImageFiles(removed);
  return sortedImages(property);
}

// Recebe todos os ids na nova ordem.
export async function reorderPropertyImages(propertyId, imageIds) {
  const property = await loadProperty(propertyId);
  const current = property.images.map((img) => String(img._id));
  const sameSet = imageIds.length === current.length && imageIds.every((id) => current.includes(String(id)));
  if (!sameSet || new Set(imageIds).size !== imageIds.length) {
    throw AppError.badRequest("A nova ordem deve conter exatamente as imagens atuais do imóvel.");
  }
  imageIds.forEach((id, index) => {
    property.images.id(id).order = index;
  });
  await property.save();
  return sortedImages(property);
}

export async function setPropertyCover(propertyId, imageId) {
  const property = await loadProperty(propertyId);
  const image = property.images.id(imageId);
  if (!image) throw AppError.notFound("Imagem não encontrada.");
  property.images.forEach((img) => {
    img.isCover = String(img._id) === String(imageId);
  });
  await property.save();
  return sortedImages(property);
}

export async function removeAllPropertyImages(property) {
  await Promise.all((property.images || []).map(removeImageFiles));
}
