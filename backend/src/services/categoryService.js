import { Category } from "../model/Category.js";
import { Property } from "../model/Property.js";
import { AppError } from "../helpers/AppError.js";
import { slugify } from "../helpers/slugify.js";
import { DEFAULT_CATEGORIES } from "../constants/defaultCategories.js";

const PUBLIC_FIELDS = "name slug fieldProfile order";

export function listActiveCategories() {
  return Category.find({ active: true }).select(PUBLIC_FIELDS).sort({ order: 1, name: 1 }).lean();
}

// Lista administrativa com a quantidade de imóveis vinculados a cada categoria.
export async function listAllCategories() {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Property.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  return categories.map((c) => ({ ...c, propertyCount: countMap.get(String(c._id)) || 0 }));
}

export async function getCategoryById(id) {
  const category = await Category.findById(id).lean();
  if (!category) throw AppError.notFound("Categoria não encontrada.");
  return category;
}

export async function getActiveCategoryBySlug(slug) {
  return Category.findOne({ slug, active: true }).select("_id").lean();
}

export async function createCategory(data) {
  const slug = slugify(data.name);
  if (!slug) throw AppError.badRequest("Nome de categoria inválido.");
  if (await Category.exists({ slug })) throw AppError.conflict("Já existe uma categoria com este nome.");
  const category = await Category.create({ ...data, slug });
  return category.toObject();
}

// O slug não muda ao renomear, para não quebrar links de busca já compartilhados.
// Categorias não são excluídas: desative-as (active=false) para tirá-las do site.
export async function updateCategory(id, data) {
  const category = await Category.findById(id);
  if (!category) throw AppError.notFound("Categoria não encontrada.");
  Object.assign(category, data);
  await category.save();
  return category.toObject();
}

// Cria as categorias padrão que ainda não existem. Idempotente: categorias já
// existentes (inclusive renomeadas/desativadas no painel) não são alteradas.
export async function ensureDefaultCategories() {
  const ops = DEFAULT_CATEGORIES.map((category) => ({
    updateOne: { filter: { slug: category.slug }, update: { $setOnInsert: category }, upsert: true },
  }));
  const result = await Category.bulkWrite(ops, { ordered: false });
  return result.upsertedCount;
}
