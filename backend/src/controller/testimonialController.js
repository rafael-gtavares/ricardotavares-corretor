import { created, ok } from "../helpers/response.js";
import * as testimonialService from "../services/testimonialService.js";

// GET /api/testimonials
export async function listPublishedTestimonials(req, res) {
  return ok(res, await testimonialService.listPublishedTestimonials());
}

// GET /api/admin/testimonials
export async function listTestimonials(req, res) {
  return ok(res, await testimonialService.listAllTestimonials());
}

// POST /api/admin/testimonials
export async function createTestimonial(req, res) {
  return created(res, await testimonialService.createTestimonial(req.body));
}

// PUT /api/admin/testimonials/:id
export async function updateTestimonial(req, res) {
  return ok(res, await testimonialService.updateTestimonial(req.validatedParams.id, req.body));
}

// DELETE /api/admin/testimonials/:id
export async function deleteTestimonial(req, res) {
  return ok(res, await testimonialService.deleteTestimonial(req.validatedParams.id));
}
