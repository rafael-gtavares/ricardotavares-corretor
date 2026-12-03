import { describe, expect, it } from "vitest";
import { ADMIN, api, createCategory, createPropertyViaApi } from "./helpers.js";
import { Lead } from "../src/model/Lead.js";

const base = { name: "Maria Souza", email: "maria@exemplo.com", source: "contato", consent: true };

describe("formulário de interesse (leads)", () => {
  it("valida dados e exige consentimento e um meio de contato", async () => {
    const noConsent = await api().post("/api/leads").send({ ...base, consent: false });
    expect(noConsent.status).toBe(400);

    const noContact = await api().post("/api/leads").send({ name: "Maria", source: "contato", consent: true });
    expect(noContact.status).toBe(400);
    expect(noContact.body.error.details[0].message).toMatch(/e-mail ou um telefone/);

    const badEmail = await api().post("/api/leads").send({ ...base, email: "x@" });
    expect(badEmail.status).toBe(400);
    expect(await Lead.countDocuments()).toBe(0);
  });

  it("grava contato vinculado ao imóvel com cópia de código e título; admin lista e altera status", async () => {
    const category = await createCategory("apartamento");
    const property = await createPropertyViaApi(category._id);

    const res = await api()
      .post("/api/leads")
      .send({ ...base, source: "detalhe", propertyId: property._id, phone: "(21) 99999-0000", message: "Quero visitar" });
    expect(res.status).toBe(201);

    const list = await api().get("/api/admin/leads").set(ADMIN);
    expect(list.body.data).toHaveLength(1);
    const lead = list.body.data[0];
    expect(lead).toMatchObject({ propertyCode: "RT-0001", propertyTitle: property.title, status: "novo" });

    const updated = await api().patch(`/api/admin/leads/${lead._id}/status`).set(ADMIN).send({ status: "em_contato" });
    expect(updated.body.data.status).toBe("em_contato");

    const filtered = await api().get("/api/admin/leads?status=novo").set(ADMIN);
    expect(filtered.body.data).toHaveLength(0);
  });

  it("honeypot preenchido não grava, mas responde sucesso (o robô não percebe)", async () => {
    const bot = await api().post("/api/leads").send({ ...base, website: "http://spam" });
    expect(bot.status).toBe(201);
    expect(await Lead.countDocuments()).toBe(0);
  });
});
