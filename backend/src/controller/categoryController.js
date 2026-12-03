import { created, ok } from "../helpers/response.js";
import * as categoryService from "../services/categoryService.js";

// GET /api/categories
export async function listPublicCategories(req, res) {
  return ok(res, await categoryService.listActiveCategories());
}

// GET /api/admin/categories
export async function listCategories(req, res) {
  return ok(res, await categoryService.listAllCategories());
}

// POST /api/admin/categories
export async function createCategory(req, res) {
  return created(res, await categoryService.createCategory(req.body));
}

// PUT /api/admin/categories/:id
export async function updateCategory(req, res) {
  return ok(res, await categoryService.updateCategory(req.validatedParams.id, req.body));
}
