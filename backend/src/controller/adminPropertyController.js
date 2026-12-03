import { created, ok } from "../helpers/response.js";
import * as propertyService from "../services/propertyService.js";
import { resolveUserId } from "../services/userService.js";

// Rotas administrativas de imóveis (protegidas por authenticate + authorize).

// GET /api/admin/properties
export async function listProperties(req, res) {
  const { items, meta } = await propertyService.listAdminProperties(req.validatedQuery);
  return ok(res, items, meta);
}

// GET /api/admin/properties/:id
export async function getProperty(req, res) {
  return ok(res, await propertyService.getAdminProperty(req.validatedParams.id));
}

// POST /api/admin/properties
export async function createProperty(req, res) {
  const userId = await resolveUserId(req.auth);
  return created(res, await propertyService.createProperty(req.body, { userId }));
}

// PUT /api/admin/properties/:id
export async function updateProperty(req, res) {
  const userId = await resolveUserId(req.auth);
  return ok(res, await propertyService.updateProperty(req.validatedParams.id, req.body, { userId }));
}

// PATCH /api/admin/properties/:id/status
export async function updatePropertyStatus(req, res) {
  const userId = await resolveUserId(req.auth);
  return ok(res, await propertyService.setPropertyStatus(req.validatedParams.id, req.body.status, { userId }));
}

// PATCH /api/admin/properties/:id/featured
export async function updatePropertyFeatured(req, res) {
  const userId = await resolveUserId(req.auth);
  return ok(res, await propertyService.setPropertyFeatured(req.validatedParams.id, req.body.featured, { userId }));
}

// DELETE /api/admin/properties/:id
export async function deleteProperty(req, res) {
  return ok(res, await propertyService.deleteProperty(req.validatedParams.id));
}
