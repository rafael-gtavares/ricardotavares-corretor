import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { PANEL_ROLES } from "../constants/roles.js";
import * as controller from "../controller/authController.js";

const router = Router();
// Só usuários com papel de painel recebem o perfil; os demais recebem 403.
router.get("/me", authenticate, authorize(...PANEL_ROLES), controller.getMe);

export default router;
