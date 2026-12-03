import { describe, expect, it } from "vitest";
import { api } from "./helpers.js";

describe("rate limit do formulário público", () => {
  it("bloqueia após 5 envios na janela", async () => {
    const body = { name: "Teste", phone: "21999990000", source: "contato", consent: true };
    for (let i = 0; i < 5; i++) {
      expect((await api().post("/api/leads").send(body)).status).toBe(201);
    }
    const blocked = await api().post("/api/leads").send(body);
    expect(blocked.status).toBe(429);
    expect(blocked.headers["retry-after"]).toBeDefined();
  });
});
