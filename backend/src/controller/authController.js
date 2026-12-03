import { ok } from "../helpers/response.js";
import { syncUserProfile } from "../services/userService.js";

// GET /api/auth/me — valida a sessão e devolve o perfil do usuário do painel.
export async function getMe(req, res) {
  return ok(res, await syncUserProfile(req.auth));
}
