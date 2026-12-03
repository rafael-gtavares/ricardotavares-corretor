import { Property } from "../model/Property.js";
import { PUBLIC_SEARCH_STATUSES, SORT_OPTIONS } from "../constants/propertyEnums.js";
import { AppError } from "../helpers/AppError.js";
import { escapeRegex } from "../helpers/escapeRegex.js";
import { buildPageMeta, resolvePagination } from "../helpers/pagination.js";
import { toPublicCard, toPublicDetail } from "../helpers/propertySerializer.js";
import { getActiveCategoryBySlug } from "./categoryService.js";

// Campos lidos para montar cards (evita trafegar descrição e dados internos).
const CARD_FIELDS =
  "code slug title category purpose price status featured address.neighborhood address.city address.state features mainArea details.condoFee images createdAt";
const CATEGORY_POPULATE = { path: "category", select: "name slug fieldProfile" };

export const SORT_MAP = {
  [SORT_OPTIONS.RECENT]: { createdAt: -1, _id: -1 },
  [SORT_OPTIONS.PRICE_ASC]: { price: 1, _id: 1 },
  [SORT_OPTIONS.PRICE_DESC]: { price: -1, _id: -1 },
};

function range(min, max) {
  if (min === undefined && max === undefined) return undefined;
  const r = {};
  if (min !== undefined) r.$gte = min;
  if (max !== undefined) r.$lte = max;
  return r;
}

// Monta o filtro MongoDB da busca pública a partir da query validada.
export function buildPublicFilter(query, categoryId) {
  const filter = { status: { $in: PUBLIC_SEARCH_STATUSES } };
  if (query.purpose) filter.purpose = query.purpose;
  if (categoryId) filter.category = categoryId;
  if (query.city) filter["address.city"] = query.city;
  if (query.neighborhood) filter["address.neighborhood"] = query.neighborhood;
  if (query.featured !== undefined) filter.featured = query.featured;

  const price = range(query.minPrice, query.maxPrice);
  if (price) filter.price = price;
  const area = range(query.minArea, query.maxArea);
  if (area) filter.mainArea = area;

  if (query.bedrooms) filter["features.bedrooms"] = { $gte: query.bedrooms };
  if (query.bathrooms) filter["features.bathrooms"] = { $gte: query.bathrooms };
  if (query.parkingSpaces) filter["features.parkingSpaces"] = { $gte: query.parkingSpaces };

  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { code: rx }, { "address.neighborhood": rx }, { "address.city": rx }];
  }
  return filter;
}

export async function searchPublicProperties(query) {
  const pagination = resolvePagination(query);
  let categoryId;
  if (query.category) {
    const category = await getActiveCategoryBySlug(query.category);
    // Categoria inexistente ou inativa: nenhum resultado (e não "todos").
    if (!category) return { items: [], meta: buildPageMeta(pagination, 0) };
    categoryId = category._id;
  }

  const filter = buildPublicFilter(query, categoryId);
  const sort = SORT_MAP[query.sort] || SORT_MAP[SORT_OPTIONS.RECENT];

  const [docs, total] = await Promise.all([
    Property.find(filter)
      .select(CARD_FIELDS)
      .populate(CATEGORY_POPULATE)
      .sort(sort)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  return { items: docs.map(toPublicCard), meta: buildPageMeta(pagination, total) };
}

async function listCards(filter, sort, limit) {
  const docs = await Property.find(filter).select(CARD_FIELDS).populate(CATEGORY_POPULATE).sort(sort).limit(limit).lean();
  return docs.map(toPublicCard);
}

export function listFeatured(limit = 8) {
  return listCards({ status: { $in: PUBLIC_SEARCH_STATUSES }, featured: true }, { updatedAt: -1 }, limit);
}

export function listRecent(limit = 8) {
  return listCards({ status: { $in: PUBLIC_SEARCH_STATUSES } }, { createdAt: -1 }, limit);
}

// O código do imóvel fica no final do slug (…-rt-0001). A busca é feita pelo
// código, então links antigos continuam válidos mesmo se o título mudar.
export function codeFromSlug(slug) {
  const match = String(slug).match(/(rt-\d+)$/i);
  return match ? match[1].toUpperCase() : null;
}

async function findBySlug(slug) {
  const code = codeFromSlug(slug);
  if (!code) throw AppError.notFound("Imóvel não encontrado.");
  const doc = await Property.findOne({ code }).populate(CATEGORY_POPULATE).lean();
  if (!doc) throw AppError.notFound("Imóvel não encontrado.");
  return doc;
}

// Detalhe público: vendidos/alugados continuam acessíveis por link direto.
export async function getPublicPropertyBySlug(slug) {
  return toPublicDetail(await findBySlug(slug));
}

// Imóveis relacionados: mesma categoria e finalidade; completa com a mesma cidade.
export async function listRelated(slug, limit = 4) {
  const base = await findBySlug(slug);
  const common = { _id: { $ne: base._id }, status: { $in: PUBLIC_SEARCH_STATUSES } };

  const primary = await listCards(
    { ...common, category: base.category?._id, purpose: base.purpose },
    { createdAt: -1 },
    limit
  );
  if (primary.length >= limit) return primary;

  const excluded = [base._id, ...primary.map((p) => p._id)];
  const extra = await listCards(
    { ...common, _id: { $nin: excluded }, "address.city": base.address.city },
    { createdAt: -1 },
    limit - primary.length
  );
  return [...primary, ...extra];
}

// Cidades e bairros com imóveis disponíveis (alimenta os filtros do site).
export async function listLocations() {
  const rows = await Property.aggregate([
    { $match: { status: { $in: PUBLIC_SEARCH_STATUSES } } },
    { $group: { _id: { city: "$address.city", neighborhood: "$address.neighborhood" }, count: { $sum: 1 } } },
    { $sort: { "_id.city": 1, "_id.neighborhood": 1 } },
    {
      $group: {
        _id: "$_id.city",
        count: { $sum: "$count" },
        neighborhoods: { $push: { name: "$_id.neighborhood", count: "$count" } },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, city: "$_id", count: 1, neighborhoods: 1 } },
  ]);
  return rows;
}
