import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Category } from "../../src/model/Category.js";
import { Property } from "../../src/model/Property.js";
import { Lead } from "../../src/model/Lead.js";
import { Testimonial } from "../../src/model/Testimonial.js";
import { propertyBodySchema } from "../../src/validators/propertySchemas.js";
import { ensureDefaultCategories } from "../../src/services/categoryService.js";
import { createProperty } from "../../src/services/propertyService.js";
import { storePropertyImage } from "../../src/services/propertyImageService.js";
import { buildDemoProperties } from "./data/properties.js";
import { DEMO_LEADS } from "./data/leads.js";
import { DEMO_TESTIMONIALS } from "./data/testimonials.js";

const ASSETS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "assets");
const BUILT_GROUPS = new Set(["casa", "apartamento", "cobertura"]);
const DAY = 24 * 60 * 60 * 1000;

async function loadImageGroups() {
  const groups = {};
  for (const entry of await fs.readdir(ASSETS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(ASSETS_DIR, entry.name);
    groups[entry.name] = (await fs.readdir(dir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => path.join(dir, f));
  }
  return groups;
}

// Capa da categoria + fotos complementares, escolhidas de forma determinística.
function imagesFor(index, group, groups) {
  const own = groups[group] || [];
  const files = own.length ? [own[index % own.length]] : [];
  if (BUILT_GROUPS.has(group) && groups.interior?.length) {
    files.push(groups.interior[index % groups.interior.length], groups.interior[(index + 1) % groups.interior.length]);
  } else if (own.length > 1) {
    files.push(own[(index + 1) % own.length]);
  }
  return [...new Set(files)];
}

async function attachImages(property, files) {
  const images = [];
  for (const [order, file] of files.entries()) {
    const stored = await storePropertyImage(property._id, await fs.readFile(file));
    images.push({ ...stored, order, isCover: order === 0 });
  }
  // timestamps: false — não altera o updatedAt definido pelo seed.
  await Property.updateOne({ _id: property._id }, { $set: { images } }, { timestamps: false });
  return images.length;
}

async function seedProperties({ now, limit, withImages, log }) {
  const categories = await Category.find().select("_id slug").lean();
  const categoryIds = Object.fromEntries(categories.map((c) => [c.slug, c._id]));
  const groups = withImages ? await loadImageGroups() : {};
  const defs = buildDemoProperties(now).slice(0, limit);
  const createdIds = [];
  const stats = { created: 0, skipped: 0, imagesRepaired: 0, images: 0 };

  for (const [index, def] of defs.entries()) {
    const existing = await Property.findOne({ seedKey: def.seedKey }).select("_id images").lean();
    if (existing) {
      stats.skipped++;
      createdIds[index] = existing._id;
      // Reparo idempotente: imóvel do seed sem fotos (execução interrompida).
      if (withImages && existing.images.length === 0) {
        stats.images += await attachImages(existing, imagesFor(index, def.imageGroup, groups));
        stats.imagesRepaired++;
      }
      continue;
    }

    const categoryId = categoryIds[def.categorySlug];
    if (!categoryId) throw new Error(`Categoria "${def.categorySlug}" não encontrada.`);
    const data = propertyBodySchema.parse({ ...def.data, category: String(categoryId) });
    const property = await createProperty(data, { extra: { isDemo: true, seedKey: def.seedKey } });
    createdIds[index] = property._id;

    if (withImages) stats.images += await attachImages(property, imagesFor(index, def.imageGroup, groups));

    // Datas espalhadas no último ano (alimentam o gráfico de evolução).
    const updatedAt = new Date(Math.min(now.getTime(), def.createdAt.getTime() + (index % 5) * 3 * DAY));
    await Property.collection.updateOne({ _id: property._id }, { $set: { createdAt: def.createdAt, updatedAt } });
    stats.created++;
    log(`  + ${property.code} ${data.title}`);
  }
  return { stats, propertyIds: createdIds };
}

async function seedLeads({ now, propertyIds }) {
  let created = 0;
  for (const [index, lead] of DEMO_LEADS.entries()) {
    const seedKey = `demo-lead-${String(index + 1).padStart(2, "0")}`;
    if (await Lead.exists({ seedKey })) continue;

    const { propertyIndex, daysAgo, source, ...fields } = lead;
    const doc = { ...fields, consent: true, isDemo: true, seedKey, source: source || "detalhe" };
    const propertyId = propertyIndex !== undefined ? propertyIds[propertyIndex] : undefined;
    if (propertyId) {
      const property = await Property.findById(propertyId).select("code title").lean();
      Object.assign(doc, { property: property._id, propertyCode: property.code, propertyTitle: property.title });
    } else if (doc.source === "detalhe") {
      continue; // imóvel fora do limite usado (testes)
    }
    const createdLead = await Lead.create(doc);
    const date = new Date(now.getTime() - daysAgo * DAY);
    await Lead.collection.updateOne({ _id: createdLead._id }, { $set: { createdAt: date, updatedAt: date } });
    created++;
  }
  return created;
}

async function seedTestimonials() {
  let created = 0;
  for (const [index, item] of DEMO_TESTIMONIALS.entries()) {
    const seedKey = `demo-testimonial-${index + 1}`;
    const result = await Testimonial.updateOne(
      { seedKey },
      { $setOnInsert: { ...item, seedKey, isDemo: true, published: true, order: index } },
      { upsert: true }
    );
    created += result.upsertedCount;
  }
  return created;
}

/**
 * Popula o banco já conectado com dados de demonstração.
 * Idempotente: nada é duplicado, sobrescrito ou apagado.
 */
export async function runSeed({ now = new Date(), propertyLimit, withImages = true, log = () => {} } = {}) {
  const categoriesCreated = await ensureDefaultCategories();
  const { stats, propertyIds } = await seedProperties({ now, limit: propertyLimit, withImages, log });
  const leadsCreated = await seedLeads({ now, propertyIds });
  const testimonialsCreated = await seedTestimonials();
  return { categoriesCreated, properties: stats, leadsCreated, testimonialsCreated };
}
