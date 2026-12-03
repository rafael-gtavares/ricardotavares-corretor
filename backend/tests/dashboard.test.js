import { describe, expect, it } from "vitest";
import { ADMIN, api, createCategory, createPropertyViaApi } from "./helpers.js";
import { Property } from "../src/model/Property.js";
import { Lead } from "../src/model/Lead.js";
import { lastMonths } from "../src/services/dashboardService.js";

describe("dashboard administrativo", () => {
  it("indicadores calculados no banco", async () => {
    const category = await createCategory("apartamento");
    const a = await createPropertyViaApi(category._id);
    const b = await createPropertyViaApi(category._id, { purpose: "aluguel", price: 3000 });
    await createPropertyViaApi(category._id);
    await api().patch(`/api/admin/properties/${a._id}/status`).set(ADMIN).send({ status: "vendido" });
    await api().patch(`/api/admin/properties/${b._id}/featured`).set(ADMIN).send({ featured: true });
    await Lead.create({ name: "X", phone: "21999990000", source: "contato", consent: true });

    const res = await api().get("/api/admin/dashboard/summary").set(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({
      total: 3,
      byStatus: { disponivel: 2, reservado: 0, vendido: 1, alugado: 0 },
      featured: 1,
      withoutImages: 3,
      leads: { new: 1, total: 1 },
    });
  });

  it("gráficos por categoria, finalidade, status e evolução mensal", async () => {
    const apto = await createCategory("apartamento");
    const casa = await createCategory("casa");
    await createPropertyViaApi(apto._id);
    await createPropertyViaApi(apto._id, { purpose: "aluguel", price: 2000 });
    const old = await createPropertyViaApi(casa._id, {
      features: { builtArea: 200, bedrooms: 3, bathrooms: 2 },
      details: {},
    });
    // Simula um cadastro de 3 meses atrás.
    const past = new Date();
    past.setUTCMonth(past.getUTCMonth() - 3, 15);
    await Property.collection.updateOne({ _id: Property.castObject({ _id: old._id })._id }, { $set: { createdAt: past } });

    const res = await api().get("/api/admin/dashboard/charts").set(ADMIN);
    const { byCategory, byPurpose, byStatus, timeline } = res.body.data;

    expect(byCategory).toEqual([
      { name: "Apartamento", count: 2 },
      { name: "Casa", count: 1 },
    ]);
    expect(byPurpose).toEqual([
      { key: "venda", count: 2 },
      { key: "aluguel", count: 1 },
    ]);
    expect(byStatus.find((s) => s.key === "disponivel").count).toBe(3);
    expect(timeline).toHaveLength(12);
    expect(timeline.at(-1)).toMatchObject({ total: 2, venda: 1, aluguel: 1 });
    expect(timeline.at(-4)).toMatchObject({ total: 1, venda: 1 });
    expect(timeline.reduce((sum, m) => sum + m.total, 0)).toBe(3);
  });

  it("atividade recente", async () => {
    const category = await createCategory("apartamento");
    await createPropertyViaApi(category._id);
    const res = await api().get("/api/admin/dashboard/activity").set(ADMIN);
    expect(res.body.data.recentlyCreated).toHaveLength(1);
    expect(res.body.data.recentlyUpdated).toHaveLength(1);
    expect(res.body.data.latestLeads).toEqual([]);
  });

  it("lastMonths gera sequência contínua atravessando o ano", () => {
    expect(lastMonths(3, new Date("2026-02-10T12:00:00Z"))).toEqual(["2025-12", "2026-01", "2026-02"]);
  });
});
