import { describe, expect, it } from "vitest";
import { EMPTY_FORM, parseNumber, toFormState, toPayload, validateForm } from "./propertyForm";

describe("formulário de imóvel", () => {
  it("interpreta números em formato brasileiro", () => {
    expect(parseNumber("850.000")).toBe(850000);
    expect(parseNumber("1.250,50")).toBe(1250.5);
    expect(parseNumber("95.5")).toBe(95.5);
    expect(parseNumber("")).toBeNull();
    expect(Number.isNaN(parseNumber("abc"))).toBe(true);
  });

  it("gera payload apenas com campos do perfil da categoria", () => {
    const form = {
      ...EMPTY_FORM,
      title: "Terreno plano",
      description: "Terreno plano com escritura definitiva e ótima localização.",
      category: "cat1",
      price: "300.000",
      address: { ...EMPTY_FORM.address, neighborhood: "Itaipu", city: "Niterói" },
      features: { totalArea: "450", bedrooms: "3" },
      details: { landArea: "450", floor: "2", acceptsFinancing: "true" },
    };
    const payload = toPayload(form, "terreno");
    expect(payload.price).toBe(300000);
    expect(payload.features).toEqual({ totalArea: 450 });
    expect(payload.details).toEqual({ landArea: 450, acceptsFinancing: true });
  });

  it("valida obrigatórios por categoria", () => {
    const errors = validateForm({ ...EMPTY_FORM, title: "Apto", category: "x" }, "apartamento");
    expect(errors).toMatchObject({
      title: expect.any(String),
      price: expect.any(String),
      "features.bedrooms": expect.any(String),
      "details.privateArea": expect.any(String),
    });
  });

  it("converte imóvel da API para o formulário", () => {
    const state = toFormState({
      title: "T", description: "D", category: { _id: "c1" }, purpose: "aluguel", price: 3000, status: "disponivel", featured: true,
      address: { neighborhood: "Icaraí", city: "Niterói", state: "RJ", fullAddress: "x", showExactAddress: true },
      features: { bedrooms: 2 }, details: { furnished: false }, amenities: ["Varanda"],
    });
    expect(state.category).toBe("c1");
    expect(state.price).toBe("3000");
    expect(state.details.furnished).toBe("false");
    expect(state.address.showExactAddress).toBe(true);
    expect(state.address).not.toHaveProperty("fullAddress");
  });
});
