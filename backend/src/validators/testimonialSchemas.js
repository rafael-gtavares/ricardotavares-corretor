import { z } from "./zod.js";

export const testimonialBodySchema = z
  .object({
    author: z.string().trim().min(2).max(80),
    text: z.string().trim().min(10).max(600),
    rating: z.number().int().min(1).max(5).optional(),
    published: z.boolean().optional(),
    order: z.number().int().min(0).max(999).optional(),
  })
  .strict();
