import request from "supertest";
import sharp from "sharp";
import { createApp } from "../src/app.js";
import { Category } from "../src/model/Category.js";

export const ADMIN = { Authorization: "Bearer admin-token" };
export const CORRETOR = { Authorization: "Bearer corretor-token" };
export const VISITOR = { Authorization: "Bearer user-token" };

const app = createApp();
export const api = () => request(app);

const CATEGORY_DEFAULTS = {
  apartamento: { name: "Apartamento", fieldProfile: "apartamento" },
  casa: { name: "Casa", fieldProfile: "residencial" },
  terreno: { name: "Terreno", fieldProfile: "terreno" },
};

export async function createCategory(slug = "apartamento", overrides = {}) {
  return Category.create({ slug, ...CATEGORY_DEFAULTS[slug], ...overrides });
}

// Payload válido de um apartamento; `overrides` substitui campos de 1º nível.
export function apartmentPayload(categoryId, overrides = {}) {
  return {
    title: "Apartamento com vista para o mar",
    description: "Apartamento amplo, reformado, com varanda e vista definitiva para o mar.",
    category: String(categoryId),
    purpose: "venda",
    price: 850000,
    address: { neighborhood: "Icaraí", city: "Niterói", state: "RJ", zipCode: "24220-000", street: "Rua A", number: "10" },
    features: { totalArea: 110, builtArea: 95, bedrooms: 3, suites: 1, bathrooms: 2, parkingSpaces: 1 },
    details: { privateArea: 95, condoFee: 1200, iptu: 300, floor: 8 },
    amenities: ["Varanda", "Piscina"],
    ...overrides,
  };
}

export async function createPropertyViaApi(categoryId, overrides = {}) {
  const res = await api().post("/api/admin/properties").set(ADMIN).send(apartmentPayload(categoryId, overrides));
  if (res.status !== 201) throw new Error(`Falha ao criar imóvel: ${JSON.stringify(res.body)}`);
  return res.body.data;
}

export function makeImageBuffer({ width = 800, height = 600, format = "jpeg" } = {}) {
  return sharp({ create: { width, height, channels: 3, background: { r: 40, g: 90, b: 160 } } })
    .toFormat(format)
    .toBuffer();
}
