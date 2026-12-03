import { sendError } from "../helpers/response.js";

export function notFound(req, res) {
  return sendError(res, 404, "Rota não encontrada.");
}
