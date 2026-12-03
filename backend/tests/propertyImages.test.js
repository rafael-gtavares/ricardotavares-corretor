import fs from "node:fs/promises";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { ADMIN, api, createCategory, createPropertyViaApi, makeImageBuffer } from "./helpers.js";
import { UPLOADS_DIR } from "../src/config/storage.js";

const exists = (p) => fs.access(p).then(() => true, () => false);
const fileOf = (url) => path.join(UPLOADS_DIR, url.replace(/^\/uploads\//, ""));

describe("fotografias dos imóveis", () => {
  let property;

  beforeEach(async () => {
    const category = await createCategory("apartamento");
    property = await createPropertyViaApi(category._id);
  });

  async function upload(count = 2) {
    let req = api().post(`/api/admin/properties/${property._id}/images`).set(ADMIN);
    for (let i = 0; i < count; i++) req = req.attach("images", await makeImageBuffer({ width: 2400, height: 1600 }), `foto${i}.jpg`);
    return req;
  }

  it("processa, grava localmente e define a primeira como capa", async () => {
    const res = await upload(2);
    expect(res.status).toBe(201);
    const images = res.body.data;
    expect(images).toHaveLength(2);
    expect(images[0]).toMatchObject({ order: 0, isCover: true, provider: "local", width: 1600 });
    expect(images[1]).toMatchObject({ order: 1, isCover: false });
    expect(images[0].url).toMatch(/^\/uploads\/properties\/.+\.webp$/);
    expect(await exists(fileOf(images[0].url))).toBe(true);
    expect(await exists(fileOf(images[0].thumbUrl))).toBe(true);

    // Arquivo servido estaticamente.
    const served = await api().get(images[0].url);
    expect(served.status).toBe(200);
    expect(served.headers["content-type"]).toBe("image/webp");
  });

  it("recusa formato não suportado e arquivo corrompido", async () => {
    const txt = await api()
      .post(`/api/admin/properties/${property._id}/images`)
      .set(ADMIN)
      .attach("images", Buffer.from("texto"), { filename: "a.txt", contentType: "text/plain" });
    expect(txt.status).toBe(400);

    const fake = await api()
      .post(`/api/admin/properties/${property._id}/images`)
      .set(ADMIN)
      .attach("images", Buffer.from("não é imagem"), { filename: "a.jpg", contentType: "image/jpeg" });
    expect(fake.status).toBe(400);
  });

  it("exige ao menos um arquivo", async () => {
    const res = await api().post(`/api/admin/properties/${property._id}/images`).set(ADMIN);
    expect(res.status).toBe(400);
  });

  it("define capa, reordena e remove (apagando os arquivos)", async () => {
    const [first, second, third] = (await upload(3)).body.data;

    const cover = await api().patch(`/api/admin/properties/${property._id}/images/${third._id}/cover`).set(ADMIN);
    expect(cover.body.data.filter((i) => i.isCover).map((i) => i._id)).toEqual([third._id]);

    const order = await api()
      .patch(`/api/admin/properties/${property._id}/images/order`)
      .set(ADMIN)
      .send({ imageIds: [third._id, first._id, second._id] });
    expect(order.body.data.map((i) => i._id)).toEqual([third._id, first._id, second._id]);

    const badOrder = await api()
      .patch(`/api/admin/properties/${property._id}/images/order`)
      .set(ADMIN)
      .send({ imageIds: [third._id, first._id] });
    expect(badOrder.status).toBe(400);

    const removed = await api().delete(`/api/admin/properties/${property._id}/images/${third._id}`).set(ADMIN);
    expect(removed.status).toBe(200);
    expect(removed.body.data).toHaveLength(2);
    // A capa removida é substituída pela primeira da ordem.
    expect(removed.body.data[0]).toMatchObject({ _id: first._id, isCover: true, order: 0 });
    expect(await exists(fileOf(third.url))).toBe(false);
    expect(await exists(fileOf(third.thumbUrl))).toBe(false);
  });

  it("excluir o imóvel apaga as fotos do armazenamento", async () => {
    const [image] = (await upload(1)).body.data;
    await api().delete(`/api/admin/properties/${property._id}`).set(ADMIN);
    expect(await exists(fileOf(image.url))).toBe(false);
  });

  it("detalhe público expõe imagens sem chaves de armazenamento", async () => {
    await upload(1);
    const res = await api().get(`/api/properties/${property.slug}`);
    expect(res.body.data.images[0]).not.toHaveProperty("storageKey");
    expect(res.body.data.cover.url).toMatch(/^\/uploads\//);
  });
});
