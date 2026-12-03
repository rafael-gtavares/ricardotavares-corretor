import { Router } from "express";
import * as controller from "../controller/dashboardController.js";

// Montado em /api/admin/dashboard
const router = Router();
router.get("/summary", controller.getSummary);
router.get("/charts", controller.getCharts);
router.get("/activity", controller.getActivity);

export default router;
