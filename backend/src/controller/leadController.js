import { created, ok } from "../helpers/response.js";
import * as leadService from "../services/leadService.js";

// POST /api/leads  (público)
export async function createLead(req, res) {
  await leadService.createLead(req.body);
  return created(res, { message: "Mensagem recebida! Em breve entraremos em contato." });
}

// GET /api/admin/leads
export async function listLeads(req, res) {
  const { items, meta } = await leadService.listLeads(req.validatedQuery);
  return ok(res, items, meta);
}

// PATCH /api/admin/leads/:id/status
export async function updateLeadStatus(req, res) {
  return ok(res, await leadService.setLeadStatus(req.validatedParams.id, req.body.status));
}
