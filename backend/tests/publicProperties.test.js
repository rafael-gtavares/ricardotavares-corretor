import { beforeEach, describe, expect, it } from "vitest";
import { ADMIN, api, createCategory, createPropertyViaApi } from "./helpers.js";

async function setStatus(id, status) {
  await api().patch(`/api/admin/properties/${id}/status`).set(ADMIN).send({ status });
}

describe("busca pública de imóveis", () => {
  let apartamento;
  let casa;
  let props;

  beforeEach(async () => {
    apartamento = await createCategory("apartamento");
    casa = await createCategory("casa");
    props = {
      a: await createPropertyViaApi(apartamento._id, { price: 500000 }),
      b: await createPropertyViaApi(apartamento._id, {
        price: 3500,
        purpose: "aluguel",
        address: { neighborhood: "Botafogo", city: "Rio de Janeiro", state: "RJ" },
        features: { bedrooms: 1, bathrooms: 1, parkingSpaces: 0 },
        details: { privateArea: 45 },
      }),
      c: await createPropertyViaApi(casa._id, {
        price: 1900000,
        features: { totalArea: 450, builtArea: 280, bedrooms: 4, suites: 3, bathrooms: 5, parkingSpaces: 3 },
        details: { landArea: 450 },
        address: { neighborhood: "Piratininga", city: "Niterói", state: "RJ" },
      }),
      sold: await createPropertyViaApi(apartamento._id, { price: 700000 }),
      rented: await createPropertyViaApi(apartamento._id, { price: 2500, purpose: "aluguel" }),
      reserved: await createPropertyViaApi(apartamento._id, { price: 650000 }),
    };
    await setStatus(props.sold._id, "vendido");
    await setStatus(props.rented._id, "alugado");
    await setStatus(props.reserved._id, "reservado");
  });

  const codes = (res) => res.body.data.map((p) => p.code).sort();

  it("lista apenas disponíveis e reservados por padrão", async () => {
    const res = await api().get("/api/properties");
    expect(res.status).toBe(200);
    expect(codes(res)).toEqual([props.a.code, props.b.code, props.c.code, props.reserved.code].sort());
    expect(res.body.meta.total).toBe(4);
  });

  it("não expõe dados internos nos cards", async () => {
    const res = await api().get("/api/properties");
    const card = res.body.data[0];
    expect(card).not.toHaveProperty("createdBy");
    expect(card).not.toHaveProperty("seedKey");
    expect(card).not.toHaveProperty("description");
    expect(card.address).not.toHaveProperty("street");
  });

  it("filtra por finalidade, categoria, cidade e bairro", async () => {
    expect(codes(await api().get("/api/properties?purpose=aluguel"))).toEqual([props.b.code]);
    expect(codes(await api().get("/api/properties?category=casa"))).toEqual([props.c.code]);
    expect(codes(await api().get("/api/properties?city=Rio de Janeiro"))).toEqual([props.b.code]);
    expect(codes(await api().get("/api/properties?neighborhood=Piratininga"))).toEqual([props.c.code]);
  });

  it("categoria desconhecida não retorna resultados", async () => {
    const res = await api().get("/api/properties?category=castelo");
    expect(res.body.data).toEqual([]);
    expect(res.body.meta.total).toBe(0);
  });

  it("filtra por faixa de preço, quartos, banheiros, vagas e metragem", async () => {
    expect(codes(await api().get("/api/properties?minPrice=600000&maxPrice=2000000"))).toEqual(
      [props.c.code, props.reserved.code].sort()
    );
    expect(codes(await api().get("/api/properties?bedrooms=4"))).toEqual([props.c.code]);
    expect(codes(await api().get("/api/properties?bathrooms=3"))).toEqual([props.c.code]);
    expect(codes(await api().get("/api/properties?parkingSpaces=2"))).toEqual([props.c.code]);
    expect(codes(await api().get("/api/properties?minArea=200"))).toEqual([props.c.code]);
    expect(codes(await api().get("/api/properties?maxArea=50"))).toEqual([props.b.code]);
  });

  it("busca textual por código ou bairro", async () => {
    expect(codes(await api().get(`/api/properties?q=${props.c.code}`))).toEqual([props.c.code]);
    expect(codes(await api().get("/api/properties?q=botafogo"))).toEqual([props.b.code]);
  });

  it("ignora caracteres especiais de regex na busca", async () => {
    const res = await api().get("/api/properties?q=.*");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("ordena por preço e por data", async () => {
    const asc = await api().get("/api/properties?sort=price_asc");
    expect(asc.body.data.map((p) => p.price)).toEqual([3500, 500000, 650000, 1900000]);
    const desc = await api().get("/api/properties?sort=price_desc");
    expect(desc.body.data[0].price).toBe(1900000);
    const recent = await api().get("/api/properties?sort=recent");
    expect(recent.body.data[0].code).toBe(props.reserved.code);
  });

  it("pagina os resultados", async () => {
    const res = await api().get("/api/properties?limit=3&page=2");
    expect(res.body.meta).toEqual({ page: 2, limit: 3, total: 4, totalPages: 2 });
    expect(res.body.data).toHaveLength(1);
  });

  it("valida parâmetros da query", async () => {
    expect((await api().get("/api/properties?purpose=permuta")).status).toBe(400);
    expect((await api().get("/api/properties?minPrice=abc")).status).toBe(400);
    expect((await api().get("/api/properties?limit=500")).status).toBe(400);
  });

  it("detalhe por slug; vendido continua acessível por link", async () => {
    const res = await api().get(`/api/properties/${props.a.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ code: props.a.code, description: expect.any(String) });
    // Endereço exato oculto por padrão.
    expect(res.body.data.address.street).toBeUndefined();
    expect(res.body.data.address.fullAddress).toBe("Icaraí, Niterói - RJ");

    const sold = await api().get(`/api/properties/${props.sold.slug}`);
    expect(sold.status).toBe(200);
    expect(sold.body.data.status).toBe("vendido");
  });

  it("resolve slug antigo pelo código", async () => {
    const res = await api().get(`/api/properties/titulo-antigo-${props.a.code.toLowerCase()}`);
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe(props.a.slug);
  });

  it("responde 404 para imóvel inexistente", async () => {
    expect((await api().get("/api/properties/nao-existe-rt-9999")).status).toBe(404);
    expect((await api().get("/api/properties/sem-codigo")).status).toBe(404);
  });

  it("relacionados: mesma categoria/finalidade sem incluir o próprio nem vendidos", async () => {
    const res = await api().get(`/api/properties/${props.a.slug}/related`);
    const related = res.body.data.map((p) => p.code);
    expect(related).toContain(props.reserved.code);
    expect(related).not.toContain(props.a.code);
    expect(related).not.toContain(props.sold.code);
  });

  it("destaques e recentes", async () => {
    await api().patch(`/api/admin/properties/${props.c._id}/featured`).set(ADMIN).send({ featured: true });
    await api().patch(`/api/admin/properties/${props.sold._id}/featured`).set(ADMIN).send({ featured: true });
    const featured = await api().get("/api/properties/featured");
    expect(featured.body.data.map((p) => p.code)).toEqual([props.c.code]);

    const recent = await api().get("/api/properties/recent");
    expect(recent.body.data).toHaveLength(4);
  });

  it("localizações agrupadas por cidade com contagem", async () => {
    const res = await api().get("/api/locations");
    expect(res.body.data).toEqual([
      {
        city: "Niterói",
        count: 3,
        neighborhoods: [
          { name: "Icaraí", count: 2 },
          { name: "Piratininga", count: 1 },
        ],
      },
      { city: "Rio de Janeiro", count: 1, neighborhoods: [{ name: "Botafogo", count: 1 }] },
    ]);
  });

  it("categorias públicas só ativas", async () => {
    await createCategory("terreno", { active: false });
    const res = await api().get("/api/categories");
    expect(res.body.data.map((c) => c.slug).sort()).toEqual(["apartamento", "casa"]);
  });
});
