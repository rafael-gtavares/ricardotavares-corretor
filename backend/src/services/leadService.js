import { Lead } from "../model/Lead.js";
import { Property } from "../model/Property.js";
import { LEAD_SOURCES } from "../constants/propertyEnums.js";
import { AppError } from "../helpers/AppError.js";
import { buildPageMeta, resolvePagination } from "../helpers/pagination.js";

// Registra um contato de interesse. Quando vinculado a um imóvel, guarda
// código e título para o histórico continuar legível mesmo após exclusões.
export async function createLead(data) {
  // Honeypot preenchido = robô. Responde como sucesso, sem gravar.
  if (data.website) return { ignored: true };

  const { propertyId, website, ...fields } = data; // eslint-disable-line no-unused-vars
  const lead = { ...fields };

  if (propertyId) {
    const property = await Property.findById(propertyId).select("code title").lean();
    if (!property) throw AppError.badRequest("Imóvel não encontrado.", [{ field: "propertyId", message: "Imóvel inválido." }]);
    Object.assign(lead, { property: property._id, propertyCode: property.code, propertyTitle: property.title });
  } else if (data.source === LEAD_SOURCES.DETALHE) {
    throw AppError.badRequest("Informe o imóvel de interesse.");
  }

  const created = await Lead.create(lead);
  return { _id: created._id };
}

export async function listLeads(query) {
  const pagination = resolvePagination(query, { defaultLimit: 20, maxLimit: 100 });
  const filter = query.status ? { status: query.status } : {};
  const [items, total] = await Promise.all([
    Lead.find(filter)
      .select("-isDemo -seedKey -__v")
      .populate({ path: "property", select: "slug code title" })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Lead.countDocuments(filter),
  ]);
  return { items, meta: buildPageMeta(pagination, total) };
}

export async function setLeadStatus(id, status) {
  const lead = await Lead.findByIdAndUpdate(id, { $set: { status } }, { new: true, runValidators: true })
    .select("status updatedAt")
    .lean();
  if (!lead) throw AppError.notFound("Contato não encontrado.");
  return lead;
}
