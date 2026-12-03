import { z, objectId, queryInt } from "./zod.js";
import { LEAD_SOURCE_VALUES, LEAD_STATUS_VALUES } from "../constants/propertyEnums.js";

const phoneRegex = /^[\d\s()+-]{8,20}$/;

export const leadBodySchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.email({ message: "E-mail inválido." }).max(160).optional().or(z.literal("").transform(() => undefined)),
    phone: z
      .string()
      .trim()
      .regex(phoneRegex, { message: "Telefone inválido." })
      .optional()
      .or(z.literal("").transform(() => undefined)),
    message: z.string().trim().max(2000).optional().or(z.literal("").transform(() => undefined)),
    propertyId: objectId.optional(),
    source: z.enum(LEAD_SOURCE_VALUES),
    consent: z.literal(true, { message: "É necessário concordar com o uso dos dados para contato." }),
    // Honeypot anti-spam: campo invisível que pessoas deixam vazio. Se vier
    // preenchido, o service descarta o envio silenciosamente.
    website: z.string().max(500).optional(),
  })
  .strict()
  .refine((data) => data.email || data.phone, {
    message: "Informe um e-mail ou um telefone para contato.",
    path: ["email"],
  });

export const leadStatusBodySchema = z.object({ status: z.enum(LEAD_STATUS_VALUES) }).strict();

export const leadListQuerySchema = z.object({
  status: z.preprocess((v) => (v === "" ? undefined : v), z.enum(LEAD_STATUS_VALUES).optional()),
  page: queryInt,
  limit: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().min(1).max(100).optional()),
});
