import fs from "node:fs/promises";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

// Firebase Admin falso: o token informa o usuário. Assim os middlewares
// reais de autenticação/autorização são exercitados sem rede.
vi.mock("../src/config/firebase.js", () => {
  const users = {
    "admin-token": { uid: "admin-uid", email: "admin@teste.com", name: "Admin Teste", role: "admin" },
    "corretor-token": { uid: "corretor-uid", email: "corretor@teste.com", role: "corretor" },
    "user-token": { uid: "user-uid", email: "visitante@teste.com" },
  };
  const admin = {
    auth: () => ({
      verifyIdToken: async (token) => {
        if (!users[token]) throw new Error("token inválido");
        return users[token];
      },
    }),
  };
  return { initFirebaseAdmin: () => admin, normalizePrivateKey: (k) => k, default: admin };
});

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri("rt-imoveis-test"));
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
  vi.clearAllMocks();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
  await fs.rm(process.env.UPLOADS_DIR, { recursive: true, force: true });
});
