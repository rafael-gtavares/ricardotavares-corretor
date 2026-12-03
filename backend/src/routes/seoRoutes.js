import { Router } from "express";
import * as controller from "../controller/seoController.js";

const router = Router();
router.get("/sitemap.xml", controller.getSitemap);
router.get("/robots.txt", controller.getRobots);

export default router;
