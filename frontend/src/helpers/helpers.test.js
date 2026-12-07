import { describe, expect, it } from "vitest";
import { formatArea, formatMonthKey, formatPrice, plural } from "./formatters";
import { buildWhatsAppLink, propertyWhatsAppMessage } from "./whatsapp";
import { applyFilterChange, cleanFilters, countActiveFilters, filtersFromSearchParams } from "./searchFilters";

describe("formatters", () => {
  it("formata preço de venda e aluguel", () => {
    expect(formatPrice(850000, "venda").replace(/\s/g, " ")).toBe("R$ 850.000");
    expect(formatPrice(3500, "aluguel").replace(/\s/g, " ")).toBe("R$ 3.500/mês");
    expect(formatPrice(null)).toBe("Consulte");
  });
  it("formata áreas e hectares", () => {
    expect(formatArea(95)).toBe("95 m²");
    expect(formatArea(25000)).toBe("2,5 ha");
    expect(formatArea(null)).toBeNull();
  });
  it("plural e mês", () => {
    expect(plural(1, "quarto", "quartos")).toBe("1 quarto");
    expect(plural(3, "quarto", "quartos")).toBe("3 quartos");
    expect(formatMonthKey("2026-03")).toBe("mar/26");
  });
});

describe("whatsapp", () => {
  it("gera link com mensagem codificada contendo código e título", () => {
    const msg = propertyWhatsAppMessage(
      { code: "RT-0001", title: "Apartamento em Icaraí", price: 500000, purpose: "venda" },
      "https://site/imoveis/x"
    );
    expect(msg).toContain("RT-0001 — Apartamento em Icaraí");
    const link = buildWhatsAppLink("(21) 99623-6303", msg);
    expect(link.startsWith("https://wa.me/21996236303?text=")).toBe(true);
    expect(decodeURIComponent(link.split("text=")[1])).toBe(msg);
  });
  it("retorna null sem número", () => {
    expect(buildWhatsAppLink("", "oi")).toBeNull();
  });
});

describe("filtros de busca", () => {
  it("lê da URL ignorando vazios e chaves desconhecidas", () => {
    const params = new URLSearchParams("purpose=venda&city=&foo=bar&bedrooms=2");
    expect(filtersFromSearchParams(params)).toEqual({ purpose: "venda", bedrooms: "2" });
  });
  it("mudança de filtro volta para a página 1; troca de página mantém", () => {
    expect(applyFilterChange({ purpose: "venda", page: "3" }, { city: "Niterói" })).toEqual({ purpose: "venda", city: "Niterói" });
    expect(applyFilterChange({ purpose: "venda" }, { page: 2 })).toEqual({ purpose: "venda", page: "2" });
  });
  it("limpa e conta filtros ativos", () => {
    expect(cleanFilters({ city: "", q: null, bedrooms: 0 })).toEqual({ bedrooms: "0" });
    expect(countActiveFilters({ purpose: "venda", city: "Niterói", sort: "recent", minPrice: "1" })).toBe(2);
  });
});
