import { describe, expect, it } from "vitest";
import { ADMIN, CORRETOR, VISITOR, api } from "./helpers.js";
import { User } from "../src/model/User.js";

const ID = "64b7f0c2a1b2c3d4e5f60718";

// Todas as rotas administrativas devem recusar acesso sem token/papel.
const ADMIN_ROUTES = [
  ["get", "/api/admin/properties"],
  ["post", "/api/admin/properties"],
  ["get", `/api/admin/properties/${ID}`],
  ["put", `/api/admin/properties/${ID}`],
  ["patch", `/api/admin/properties/${ID}/status`],
  ["patch", `/api/admin/properties/${ID}/featured`],
  ["delete", `/api/admin/properties/${ID}`],
  ["post", `/api/admin/properties/${ID}/images`],
  ["patch", `/api/admin/properties/${ID}/images/order`],
  ["patch", `/api/admin/properties/${ID}/images/${ID}/cover`],
  ["delete", `/api/admin/properties/${ID}/images/${ID}`],
  ["get", "/api/admin/categories"],
  ["post", "/api/admin/categories"],
  ["put", `/api/admin/categories/${ID}`],
  ["get", "/api/admin/leads"],
  ["patch", `/api/admin/leads/${ID}/status`],
  ["get", "/api/admin/testimonials"],
  ["post", "/api/admin/testimonials"],
  ["put", `/api/admin/testimonials/${ID}`],
  ["delete", `/api/admin/testimonials/${ID}`],
  ["get", "/api/admin/dashboard/summary"],
  ["get", "/api/admin/dashboard/charts"],
  ["get", "/api/admin/dashboard/activity"],
];

describe("autenticação e autorização", () => {
  it.each(ADMIN_ROUTES)("%s %s responde 401 sem token", async (method, path) => {
    const res = await api()[method](path);
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false, error: { message: expect.any(String) } });
  });

  it.each(ADMIN_ROUTES)("%s %s responde 401 com token inválido", async (method, path) => {
    const res = await api()[method](path).set({ Authorization: "Bearer forjado" });
    expect(res.status).toBe(401);
  });

  it.each(ADMIN_ROUTES)("%s %s responde 403 para usuário sem papel", async (method, path) => {
    const res = await api()[method](path).set(VISITOR);
    expect(res.status).toBe(403);
  });

  it("papel 'corretor' ainda não acessa o painel", async () => {
    const res = await api().get("/api/admin/properties").set(CORRETOR);
    expect(res.status).toBe(403);
  });

  it("recusa esquema de autorização diferente de Bearer", async () => {
    const res = await api().get("/api/admin/properties").set({ Authorization: "Basic admin-token" });
    expect(res.status).toBe(401);
  });

  it("GET /api/auth/me cria o perfil local do administrador sem senha", async () => {
    const res = await api().get("/api/auth/me").set(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ uid: "admin-uid", email: "admin@teste.com", role: "admin" });

    const user = await User.findOne({ firebaseUid: "admin-uid" }).lean();
    expect(user).toBeTruthy();
    expect(user).not.toHaveProperty("password");
    expect(user.lastLoginAt).toBeInstanceOf(Date);

    // Idempotente: segunda chamada não duplica.
    await api().get("/api/auth/me").set(ADMIN);
    expect(await User.countDocuments()).toBe(1);
  });

  it("GET /api/auth/me responde 403 para usuário sem papel", async () => {
    const res = await api().get("/api/auth/me").set(VISITOR);
    expect(res.status).toBe(403);
  });

  it("rotas públicas não exigem token", async () => {
    const res = await api().get("/api/properties");
    expect(res.status).toBe(200);
  });
});
