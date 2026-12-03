import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { publicSearchQuerySchema, slugParams } from "../validators/propertySchemas.js";
import * as controller from "../controller/propertyController.js";

const router = Router();

// Caminhos estáticos antes de /:slug.
router.get("/", validate({ query: publicSearchQuerySchema }), controller.searchProperties);
router.get("/featured", controller.listFeaturedProperties);
router.get("/recent", controller.listRecentProperties);
router.get("/:slug", validate({ params: slugParams }), controller.getPropertyBySlug);
router.get("/:slug/related", validate({ params: slugParams }), controller.listRelatedProperties);

export default router;
