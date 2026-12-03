import { describe, expect, it } from "vitest";
import { validateCategoryFields } from "../src/constants/categoryRules.js";

describe("regras de campos por categoria", () => {
  it("aceita apartamento completo", () => {
    const errors = validateCategoryFields("apartamento", {
      features: { bedrooms: 2, bathrooms: 1 },
      details: { privateArea: 70, floor: 5 },
    });
    expect(errors).toEqual([]);
  });

  it("exige campos obrigatórios do perfil", () => {
    const errors = validateCategoryFields("apartamento", { features: {}, details: {} });
    expect(errors.map((e) => e.field)).toEqual(["features.bedrooms", "features.bathrooms", "details.privateArea"]);
  });

  it("recusa campos que não se aplicam (terreno com quartos)", () => {
    const errors = validateCategoryFields("terreno", { features: { totalArea: 360, bedrooms: 2 }, details: { floor: 3 } });
    expect(errors.map((e) => e.field)).toEqual(["features.bedrooms", "details.floor"]);
  });

  it("ignora campos vazios/nulos", () => {
    const errors = validateCategoryFields("terreno", { features: { totalArea: 360, bedrooms: null }, details: { floor: "" } });
    expect(errors).toEqual([]);
  });

  it("perfil desconhecido gera erro", () => {
    expect(validateCategoryFields("inexistente", {})).toHaveLength(1);
  });
});
