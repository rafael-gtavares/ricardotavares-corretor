import { describe, expect, it } from "vitest";
import { ADMIN, api, createCategory, createPropertyViaApi } from "./helpers.js";

describe("categorias (admin)", () => {
  it("cria, impede duplicidade, edita e conta imóveis vinculados", async () => {
    const created = await api().post("/api/admin/categories").set(ADMIN).send({ name: "Flat", fieldProfile: "apartamento" });
    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe("flat");

    const dup = await api().post("/api/admin/categories").set(ADMIN).send({ name: "flat", fieldProfile: "apartamento" });
    expect(dup.status).toBe(409);

    const invalid = await api().post("/api/admin/categories").set(ADMIN).send({ name: "Galpão", fieldProfile: "industrial" });
    expect(invalid.status).toBe(400);

    await createPropertyViaApi(created.body.data._id);
    const updated = await api()
      .put(`/api/admin/categories/${created.body.data._id}`)
      .set(ADMIN)
      .send({ name: "Flat / Studio", fieldProfile: "apartamento", active: false });
    expect(updated.body.data).toMatchObject({ name: "Flat / Studio", slug: "flat", active: false });

    const list = await api().get("/api/admin/categories").set(ADMIN);
    expect(list.body.data[0]).toMatchObject({ slug: "flat", propertyCount: 1 });
  });

  it("imóvel existente pode continuar em categoria desativada", async () => {
    const category = await createCategory("apartamento");
    const property = await createPropertyViaApi(category._id);
    await api().put(`/api/admin/categories/${category._id}`).set(ADMIN).send({ name: "Apartamento", fieldProfile: "apartamento", active: false });
    const { body, status } = await api()
      .put(`/api/admin/properties/${property._id}`)
      .set(ADMIN)
      .send({
        title: property.title,
        description: property.description,
        category: String(category._id),
        purpose: "venda",
        price: 900000,
        address: { neighborhood: "Icaraí", city: "Niterói", state: "RJ" },
        features: { bedrooms: 3, bathrooms: 2 },
        details: { privateArea: 90 },
      });
    expect(status).toBe(200);
    expect(body.data.price).toBe(900000);
  });
});

describe("depoimentos", () => {
  it("público só vê publicados; admin faz CRUD", async () => {
    const pub = await api().post("/api/admin/testimonials").set(ADMIN).send({ author: "Ana", text: "Atendimento excelente do início ao fim.", published: true });
    const draft = await api().post("/api/admin/testimonials").set(ADMIN).send({ author: "João", text: "Ótima experiência na compra." });
    expect(pub.status).toBe(201);

    const list = await api().get("/api/testimonials");
    expect(list.body.data.map((t) => t.author)).toEqual(["Ana"]);

    await api().put(`/api/admin/testimonials/${draft.body.data._id}`).set(ADMIN).send({ author: "João", text: "Ótima experiência na compra.", published: true });
    expect((await api().get("/api/testimonials")).body.data).toHaveLength(2);

    const del = await api().delete(`/api/admin/testimonials/${pub.body.data._id}`).set(ADMIN);
    expect(del.status).toBe(200);
    expect((await api().get("/api/admin/testimonials").set(ADMIN)).body.data).toHaveLength(1);
  });
});
