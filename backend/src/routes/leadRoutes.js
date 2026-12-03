import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { idParams } from "../validators/zod.js";
import { leadBodySchema, leadListQuerySchema, leadStatusBodySchema } from "../validators/leadSchemas.js";
import * as controller from "../controller/leadController.js";

// Envio público com limite estrito por IP (anti-spam).
const leadLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 5,
  message: "Você enviou muitas mensagens em pouco tempo. Tente novamente em alguns minutos.",
});

export const publicLeadRoutes = Router();
publicLeadRoutes.post("/", leadLimiter, validate({ body: leadBodySchema }), controller.createLead);

// Montado em /api/admin/leads
export const adminLeadRoutes = Router();
adminLeadRoutes.get("/", validate({ query: leadListQuerySchema }), controller.listLeads);
adminLeadRoutes.patch("/:id/status", validate({ params: idParams, body: leadStatusBodySchema }), controller.updateLeadStatus);
