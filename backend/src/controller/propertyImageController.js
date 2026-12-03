import { created, ok } from "../helpers/response.js";
import * as imageService from "../services/propertyImageService.js";

// POST /api/admin/properties/:id/images  (multipart, campo "images")
export async function uploadImages(req, res) {
  return created(res, await imageService.addPropertyImages(req.validatedParams.id, req.files));
}

// DELETE /api/admin/properties/:id/images/:imageId
export async function deleteImage(req, res) {
  const { id, imageId } = req.validatedParams;
  return ok(res, await imageService.removePropertyImage(id, imageId));
}

// PATCH /api/admin/properties/:id/images/order
export async function reorderImages(req, res) {
  return ok(res, await imageService.reorderPropertyImages(req.validatedParams.id, req.body.imageIds));
}

// PATCH /api/admin/properties/:id/images/:imageId/cover
export async function setCover(req, res) {
  const { id, imageId } = req.validatedParams;
  return ok(res, await imageService.setPropertyCover(id, imageId));
}
