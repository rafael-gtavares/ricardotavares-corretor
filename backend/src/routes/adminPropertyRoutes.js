import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { uploadImages } from "../middleware/upload.js";
import { idParams } from "../validators/zod.js";
import {
  adminListQuerySchema,
  featuredBodySchema,
  imageOrderBodySchema,
  imageParams,
  propertyBodySchema,
  statusBodySchema,
} from "../validators/propertySchemas.js";
import * as controller from "../controller/adminPropertyController.js";
import * as imageController from "../controller/propertyImageController.js";

// Montado em /api/admin/properties — autenticação/autorização aplicadas em routes/index.js.
const router = Router();

router.get("/", validate({ query: adminListQuerySchema }), controller.listProperties);
router.post("/", validate({ body: propertyBodySchema }), controller.createProperty);
router.get("/:id", validate({ params: idParams }), controller.getProperty);
router.put("/:id", validate({ params: idParams, body: propertyBodySchema }), controller.updateProperty);
router.patch("/:id/status", validate({ params: idParams, body: statusBodySchema }), controller.updatePropertyStatus);
router.patch("/:id/featured", validate({ params: idParams, body: featuredBodySchema }), controller.updatePropertyFeatured);
router.delete("/:id", validate({ params: idParams }), controller.deleteProperty);

// Fotografias
router.post("/:id/images", validate({ params: idParams }), uploadImages, imageController.uploadImages);
router.patch(
  "/:id/images/order",
  validate({ params: idParams, body: imageOrderBodySchema }),
  imageController.reorderImages
);
router.patch("/:id/images/:imageId/cover", validate({ params: imageParams }), imageController.setCover);
router.delete("/:id/images/:imageId", validate({ params: imageParams }), imageController.deleteImage);

export default router;
