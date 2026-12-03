import { beforeEach, describe, expect, it } from "vitest";
import { ADMIN, api, apartmentPayload, createCategory, createPropertyViaApi } from "./helpers.js";
import { Property } from "../src/model/Property.js";
import { User } from "../src/model/User.js";

describe("CRUD administrativo de imóveis", () => {
  let apartamento;
  let terreno;

  beforeEach(async () => {
    apartamento = await createCategory("apartamento");
    terreno = await createCategory("terreno");
  });

  it("cria imóvel com código sequencial, slug amigável e auditoria", async () => {
    const first = await createPropertyViaApi(apartamento._id);
    const second = await createPropertyViaApi(apartamento._id, { purpose: "aluguel", price: 4500 });

    expect(first.code).toBe("RT-0001");
    expect(second.code).toBe("RT-0002");
    expect(first.slug).toBe("apartamento-venda-icarai-niteroi-3-quartos-rt-0001");
    expect(first.status).toBe("disponivel");
    expect(first.mainArea).toBe(95);
    expect(first.address.fullAddress).toBe("Rua A, 10, Icaraí, Niterói - RJ — CEP 24220-000");
    expect(first.category).toMatchObject({ slug: "apartamento" });

    const user = await User.findOne({ firebaseUid: "admin-uid" });
    expect(String(first.createdBy)).toBe(String(user._id));
  });

  it("recusa campos fora do contrato (code, images, campos desconhecidos)", async () => {
    const res = await api()
      .post("/api/admin/properties")
      .set(ADMIN)
      .send({ ...apartmentPayload(apartamento._id), code: "RT-9999", images: [] });
    expect(res.status).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  it("valida campos obrigatórios e tipos", async () => {
    const res = await api().post("/api/admin/properties").set(ADMIN).send({ title: "Oi" });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(["title", "description", "category", "purpose", "price", "address"]));
  });

  it("aplica regras específicas da categoria", async () => {
    const res = await api()
      .post("/api/admin/properties")
      .set(ADMIN)
      .send(apartmentPayload(terreno._id, { features: { totalArea: 300, bedrooms: 3 }, details: {} }));
    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([
      { field: "features.bedrooms", message: expect.stringContaining("não se aplica") },
    ]);
  });

  it("recusa categoria inexistente ou desativada na criação", async () => {
    const inactive = await createCategory("casa", { active: false });
    const missing = await api()
      .post("/api/admin/properties")
      .set(ADMIN)
      .send(apartmentPayload("64b7f0c2a1b2c3d4e5f60718"));
    expect(missing.status).toBe(400);

    const res = await api()
      .post("/api/admin/properties")
      .set(ADMIN)
      .send(apartmentPayload(inactive._id, { details: {} }));
    expect(res.status).toBe(400);
  });

  it("edita imóvel mantendo código e regenerando o slug", async () => {
    const created = await createPropertyViaApi(apartamento._id);
    const payload = apartmentPayload(apartamento._id, {
      title: "Apartamento reformado em Icaraí",
      address: { neighborhood: "Santa Rosa", city: "Niterói", state: "RJ" },
    });
    const res = await api().put(`/api/admin/properties/${created._id}`).set(ADMIN).send(payload);
    expect(res.status).toBe(200);
    expect(res.body.data.code).toBe("RT-0001");
    expect(res.body.data.title).toBe("Apartamento reformado em Icaraí");
    expect(res.body.data.slug).toBe("apartamento-venda-santa-rosa-niteroi-3-quartos-rt-0001");
    expect(res.body.data.address.street).toBeUndefined();
  });

  it("altera status e destaque", async () => {
    const created = await createPropertyViaApi(apartamento._id);
    const status = await api().patch(`/api/admin/properties/${created._id}/status`).set(ADMIN).send({ status: "vendido" });
    expect(status.status).toBe(200);
    expect(status.body.data.status).toBe("vendido");

    const invalid = await api().patch(`/api/admin/properties/${created._id}/status`).set(ADMIN).send({ status: "sumiu" });
    expect(invalid.status).toBe(400);

    const featured = await api().patch(`/api/admin/properties/${created._id}/featured`).set(ADMIN).send({ featured: true });
    expect(featured.body.data.featured).toBe(true);
  });

  it("exclui imóvel e responde 404 depois", async () => {
    const created = await createPropertyViaApi(apartamento._id);
    const del = await api().delete(`/api/admin/properties/${created._id}`).set(ADMIN);
    expect(del.status).toBe(200);
    expect(await Property.countDocuments()).toBe(0);

    const again = await api().get(`/api/admin/properties/${created._id}`).set(ADMIN);
    expect(again.status).toBe(404);
  });

  it("responde 400 para id malformado", async () => {
    const res = await api().get("/api/admin/properties/123").set(ADMIN);
    expect(res.status).toBe(400);
  });

  it("lista com filtros, busca e paginação (inclui todos os status)", async () => {
    for (let i = 0; i < 5; i++) await createPropertyViaApi(apartamento._id, { price: 100000 * (i + 1) });
    const sold = await createPropertyViaApi(apartamento._id, { title: "Apartamento vendido no Centro" });
    await api().patch(`/api/admin/properties/${sold._id}/status`).set(ADMIN).send({ status: "vendido" });

    const page = await api().get("/api/admin/properties?limit=4&page=2").set(ADMIN);
    expect(page.body.meta).toEqual({ page: 2, limit: 4, total: 6, totalPages: 2 });
    expect(page.body.data).toHaveLength(2);

    const byStatus = await api().get("/api/admin/properties?status=vendido").set(ADMIN);
    expect(byStatus.body.data).toHaveLength(1);

    const byCode = await api().get("/api/admin/properties?q=rt-0003").set(ADMIN);
    expect(byCode.body.data.map((p) => p.code)).toEqual(["RT-0003"]);
  });
});
