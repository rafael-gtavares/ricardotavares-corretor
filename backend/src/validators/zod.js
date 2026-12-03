import { z } from "zod";

// Instância única do zod com mensagens padrão em português.
z.config(z.locales.pt());

// Converte "" / null vindos de query string em undefined.
const emptyToUndefined = (value) => (value === "" || value === null ? undefined : value);

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, { message: "Identificador inválido." });

// Número opcional em query string ("3" → 3; "" → undefined).
export const queryNumber = z.preprocess(emptyToUndefined, z.coerce.number().nonnegative().optional());
export const queryInt = z.preprocess(emptyToUndefined, z.coerce.number().int().nonnegative().optional());
export const queryString = z.preprocess(emptyToUndefined, z.string().trim().max(120).optional());
export const queryBoolean = z.preprocess(
  emptyToUndefined,
  z.enum(["true", "false"]).transform((v) => v === "true").optional()
);

export const idParams = z.object({ id: objectId });

export { z };
