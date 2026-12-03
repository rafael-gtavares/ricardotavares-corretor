import { ok } from "../helpers/response.js";
import * as queryService from "../services/propertyQueryService.js";

// Rotas públicas de imóveis.

// GET /api/properties
export async function searchProperties(req, res) {
  const { items, meta } = await queryService.searchPublicProperties(req.validatedQuery);
  return ok(res, items, meta);
}

// GET /api/properties/featured
export async function listFeaturedProperties(req, res) {
  return ok(res, await queryService.listFeatured());
}

// GET /api/properties/recent
export async function listRecentProperties(req, res) {
  return ok(res, await queryService.listRecent());
}

// GET /api/properties/:slug
export async function getPropertyBySlug(req, res) {
  return ok(res, await queryService.getPublicPropertyBySlug(req.validatedParams.slug));
}

// GET /api/properties/:slug/related
export async function listRelatedProperties(req, res) {
  return ok(res, await queryService.listRelated(req.validatedParams.slug));
}

// GET /api/locations
export async function listLocations(req, res) {
  return ok(res, await queryService.listLocations());
}
