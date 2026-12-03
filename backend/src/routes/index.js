import { Router } from "express";
import mongoose from "mongoose";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { PANEL_ROLES } from "../constants/roles.js";
import { ok } from "../helpers/response.js";
import propertyRoutes from "./propertyRoutes.js";
import adminPropertyRoutes from "./adminPropertyRoutes.js";
import dashboardRoutes from "./dashboardRoutes.js";
import authRoutes from "./authRoutes.js";
import { adminCategoryRoutes, publicCategoryRoutes } from "./categoryRoutes.js";
import { adminLeadRoutes, publicLeadRoutes } from "./leadRoutes.js";
import { adminTestimonialRoutes, publicTestimonialRoutes } from "./testimonialRoutes.js";
import { listLocations } from "../controller/propertyController.js";

const api = Router();

// ─── Públicas ───────────────────────────────────────────────
api.get("/health", (req, res) => ok(res, { status: "ok", database: mongoose.connection.readyState === 1 }));
api.use("/properties", propertyRoutes);
api.get("/locations", listLocations);
api.use("/categories", publicCategoryRoutes);
api.use("/testimonials", publicTestimonialRoutes);
api.use("/leads", publicLeadRoutes);
api.use("/auth", authRoutes);

// ─── Administrativas ────────────────────────────────────────
// TODAS as rotas abaixo exigem token Firebase válido e papel de painel.
const admin = Router();
admin.use(authenticate, authorize(...PANEL_ROLES));
admin.use("/properties", adminPropertyRoutes);
admin.use("/categories", adminCategoryRoutes);
admin.use("/leads", adminLeadRoutes);
admin.use("/testimonials", adminTestimonialRoutes);
admin.use("/dashboard", dashboardRoutes);
api.use("/admin", admin);

export default api;
