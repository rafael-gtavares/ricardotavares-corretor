import { Property } from "../model/Property.js";
import { Category } from "../model/Category.js";
import { Counter } from "../model/Counter.js";
import { validateCategoryFields } from "../constants/categoryRules.js";
import { AppError } from "../helpers/AppError.js";
import { escapeRegex } from "../helpers/escapeRegex.js";
import { slugify } from "../helpers/slugify.js";
import { buildPageMeta, resolvePagination } from "../helpers/pagination.js";
import { coverOf } from "../helpers/propertySerializer.js";
import { SORT_MAP } from "./propertyQueryService.js";
import { removeAllPropertyImages } from "./propertyImageService.js";

const CATEGORY_POPULATE = { path: "category", select: "name slug fieldProfile active" };

export async function generatePropertyCode() {
  const seq = await Counter.next("property");
  return `RT-${String(seq).padStart(4, "0")}`;
}

// Slug amigável: categoria, finalidade, bairro, cidade, quartos e código.
// Ex.: apartamento-venda-icarai-niteroi-3-quartos-rt-0001
export function buildPropertySlug({ categorySlug, purpose, address, features, code }) {
  const n = features?.bedrooms;
  const bedrooms = n ? `${n} ${n === 1 ? "quarto" : "quartos"}` : "";
  return slugify([categorySlug, purpose, address?.neighborhood, address?.city, bedrooms, code].filter(Boolean).join(" "));
}

async function loadCategoryForWrite(categoryId, { requireActive }) {
  const category = await Category.findById(categoryId).lean();
  if (!category) throw AppError.badRequest("Categoria não encontrada.", [{ field: "category", message: "Categoria inválida." }]);
  if (requireActive && !category.active) {
    throw AppError.badRequest("Categoria desativada.", [{ field: "category", message: "Selecione uma categoria ativa." }]);
  }
  return category;
}

function assertCategoryFields(category, data) {
  const errors = validateCategoryFields(category.fieldProfile, data);
  if (errors.length) throw AppError.badRequest("Campos incompatíveis com a categoria.", errors);
}

// `extra` permite ao seed marcar dados de demonstração (isDemo/seedKey).
export async function createProperty(data, { userId, extra = {} } = {}) {
  const category = await loadCategoryForWrite(data.category, { requireActive: true });
  assertCategoryFields(category, data);

  const code = await generatePropertyCode();
  const property = await Property.create({
    ...data,
    code,
    slug: buildPropertySlug({ ...data, categorySlug: category.slug, code }),
    createdBy: userId,
    updatedBy: userId,
    ...extra,
  });
  return getAdminProperty(property._id);
}

export async function updateProperty(id, data, { userId } = {}) {
  const property = await Property.findById(id);
  if (!property) throw AppError.notFound("Imóvel não encontrado.");

  // Uma categoria desativada continua válida para imóveis que já a usam.
  const keepsCategory = String(property.category) === String(data.category);
  const category = await loadCategoryForWrite(data.category, { requireActive: !keepsCategory });
  assertCategoryFields(category, data);

  // PUT: substitui os campos editáveis (code, imagens e auditoria preservados).
  property.set({
    ...data,
    additionalInfo: data.additionalInfo ?? undefined,
    slug: buildPropertySlug({ ...data, categorySlug: category.slug, code: property.code }),
    updatedBy: userId,
  });
  await property.save();
  return getAdminProperty(property._id);
}

export async function getAdminProperty(id) {
  const property = await Property.findById(id).populate(CATEGORY_POPULATE).lean();
  if (!property) throw AppError.notFound("Imóvel não encontrado.");
  property.images = [...(property.images || [])].sort((a, b) => a.order - b.order);
  return property;
}

export async function listAdminProperties(query) {
  const pagination = resolvePagination(query, { defaultLimit: 20, maxLimit: 100 });
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.purpose) filter.purpose = query.purpose;
  if (query.category) filter.category = query.category;
  if (query.featured !== undefined) filter.featured = query.featured;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { code: rx }, { "address.neighborhood": rx }, { "address.city": rx }];
  }
  const sort = query.sort === "updated" ? { updatedAt: -1 } : SORT_MAP[query.sort] || SORT_MAP.recent;

  const [docs, total] = await Promise.all([
    Property.find(filter)
      .select("code slug title category purpose price status featured address.neighborhood address.city images createdAt updatedAt")
      .populate({ path: "category", select: "name slug" })
      .sort(sort)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  const items = docs.map(({ images, ...rest }) => ({ ...rest, cover: coverOf(images), imageCount: images?.length || 0 }));
  return { items, meta: buildPageMeta(pagination, total) };
}

async function patchProperty(id, update, userId) {
  const property = await Property.findByIdAndUpdate(
    id,
    { $set: { ...update, updatedBy: userId } },
    { new: true, runValidators: true }
  )
    .select("code title status featured updatedAt")
    .lean();
  if (!property) throw AppError.notFound("Imóvel não encontrado.");
  return property;
}

export function setPropertyStatus(id, status, { userId } = {}) {
  return patchProperty(id, { status }, userId);
}

export function setPropertyFeatured(id, featured, { userId } = {}) {
  return patchProperty(id, { featured }, userId);
}

// Exclui o imóvel e depois remove as fotos do armazenamento. Falha na remoção
// física é registrada no log, mas não desfaz a exclusão no banco.
export async function deleteProperty(id) {
  const property = await Property.findByIdAndDelete(id).lean();
  if (!property) throw AppError.notFound("Imóvel não encontrado.");
  await removeAllPropertyImages(property);
  return { _id: property._id, code: property.code };
}
