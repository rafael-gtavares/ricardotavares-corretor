import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { idParams } from "../validators/zod.js";
import { categoryBodySchema } from "../validators/categorySchemas.js";
import * as controller from "../controller/categoryController.js";

export const publicCategoryRoutes = Router();
publicCategoryRoutes.get("/", controller.listPublicCategories);

// Montado em /api/admin/categories
export const adminCategoryRoutes = Router();
adminCategoryRoutes.get("/", controller.listCategories);
adminCategoryRoutes.post("/", validate({ body: categoryBodySchema }), controller.createCategory);
adminCategoryRoutes.put("/:id", validate({ params: idParams, body: categoryBodySchema }), controller.updateCategory);
