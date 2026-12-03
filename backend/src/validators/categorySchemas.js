import { z } from "./zod.js";
import { FIELD_PROFILE_VALUES } from "../constants/categoryRules.js";

export const categoryBodySchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    fieldProfile: z.enum(FIELD_PROFILE_VALUES),
    active: z.boolean().optional(),
    order: z.number().int().min(0).max(999).optional(),
  })
  .strict();
