import { z, objectId, queryBoolean, queryInt, queryNumber, queryString } from "./zod.js";
import { PURPOSE_VALUES, SORT_VALUES, STATUS_VALUES } from "../constants/propertyEnums.js";
import { MAX_PAGE_SIZE } from "../helpers/pagination.js";

const optionalText = (max) => z.string().trim().max(max).optional().or(z.literal("").transform(() => undefined));
const area = z.number().nonnegative().max(100_000_000).nullable().optional();
const count = z.number().int().nonnegative().max(999).nullable().optional();
const money = z.number().nonnegative().max(1_000_000_000).nullable().optional();

const addressSchema = z
  .object({
    zipCode: z
      .string()
      .trim()
      .regex(/^\d{5}-?\d{3}$/, { message: "CEP inválido (use 00000-000)." })
      .optional()
      .or(z.literal("").transform(() => undefined)),
    street: optionalText(160),
    number: optionalText(20),
    complement: optionalText(80),
    neighborhood: z.string().trim().min(2).max(80),
    city: z.string().trim().min(2).max(80),
    state: z
      .string()
      .trim()
      .length(2, { message: "Use a sigla do estado (ex.: RJ)." })
      .transform((v) => v.toUpperCase()),
    showExactAddress: z.boolean().optional(),
  })
  .strict();

const featuresSchema = z
  .object({
    totalArea: area,
    builtArea: area,
    bedrooms: count,
    suites: count,
    bathrooms: count,
    parkingSpaces: count,
  })
  .strict();

const detailsSchema = z
  .object({
    landArea: area,
    privateArea: area,
    condoArea: area,
    condoFee: money,
    iptu: money,
    floors: count,
    floor: z.number().int().min(-5).max(300).nullable().optional(),
    furnished: z.boolean().nullable().optional(),
    acceptsFinancing: z.boolean().nullable().optional(),
  })
  .strict();

// Body de criação e edição (PUT substitui os campos editáveis).
// code, slug, images e auditoria são controlados pelo servidor.
export const propertyBodySchema = z
  .object({
    title: z.string().trim().min(5).max(140),
    description: z.string().trim().min(20).max(8000),
    category: objectId,
    purpose: z.enum(PURPOSE_VALUES),
    price: z.number().positive({ message: "Informe um preço maior que zero." }).max(1_000_000_000),
    status: z.enum(STATUS_VALUES).optional(),
    featured: z.boolean().optional(),
    address: addressSchema,
    features: featuresSchema.optional().default({}),
    details: detailsSchema.optional().default({}),
    amenities: z.array(z.string().trim().min(1).max(80)).max(40).optional().default([]),
    additionalInfo: optionalText(2000),
  })
  .strict();

export const statusBodySchema = z.object({ status: z.enum(STATUS_VALUES) }).strict();
export const featuredBodySchema = z.object({ featured: z.boolean() }).strict();

// Filtros da busca pública.
export const publicSearchQuerySchema = z.object({
  purpose: z.preprocess((v) => (v === "" ? undefined : v), z.enum(PURPOSE_VALUES).optional()),
  category: queryString, // slug da categoria
  city: queryString,
  neighborhood: queryString,
  q: queryString,
  minPrice: queryNumber,
  maxPrice: queryNumber,
  bedrooms: queryInt, // mínimo
  bathrooms: queryInt, // mínimo
  parkingSpaces: queryInt, // mínimo
  minArea: queryNumber,
  maxArea: queryNumber,
  featured: queryBoolean,
  sort: z.preprocess((v) => (v === "" ? undefined : v), z.enum(SORT_VALUES).optional()),
  page: queryInt,
  limit: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).optional()),
});

// Filtros da listagem administrativa (inclui todos os status).
export const adminListQuerySchema = z.object({
  q: queryString,
  status: z.preprocess((v) => (v === "" ? undefined : v), z.enum(STATUS_VALUES).optional()),
  purpose: z.preprocess((v) => (v === "" ? undefined : v), z.enum(PURPOSE_VALUES).optional()),
  category: z.preprocess((v) => (v === "" ? undefined : v), objectId.optional()),
  featured: queryBoolean,
  sort: z.preprocess((v) => (v === "" ? undefined : v), z.enum([...SORT_VALUES, "updated"]).optional()),
  page: queryInt,
  limit: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().min(1).max(100).optional()),
});

export const slugParams = z.object({ slug: z.string().trim().min(3).max(200) });

export const imageParams = z.object({ id: objectId, imageId: objectId });

export const imageOrderBodySchema = z
  .object({ imageIds: z.array(objectId).min(1).max(100) })
  .strict();
