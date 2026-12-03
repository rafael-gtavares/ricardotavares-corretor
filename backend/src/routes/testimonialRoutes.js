import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParams } from "../validators/zod.js";
import { testimonialBodySchema } from "../validators/testimonialSchemas.js";
import * as controller from "../controller/testimonialController.js";

export const publicTestimonialRoutes = Router();
publicTestimonialRoutes.get("/", controller.listPublishedTestimonials);

// Montado em /api/admin/testimonials
export const adminTestimonialRoutes = Router();
adminTestimonialRoutes.get("/", controller.listTestimonials);
adminTestimonialRoutes.post("/", validate({ body: testimonialBodySchema }), controller.createTestimonial);
adminTestimonialRoutes.put("/:id", validate({ params: idParams, body: testimonialBodySchema }), controller.updateTestimonial);
adminTestimonialRoutes.delete("/:id", validate({ params: idParams }), controller.deleteTestimonial);
