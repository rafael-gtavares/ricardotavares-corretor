import { assertEnv, env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import { initFirebaseAdmin } from "./config/firebase.js";
import { assertStorageDriver } from "./services/storage/index.js";
import { createApp } from "./app.js";
import { ensureDefaultCategories } from "./services/categoryService.js";

process.on("unhandledRejection", (reason) => {
  console.error("[processo] Promise rejeitada sem tratamento:", reason);
});

async function start() {
  assertEnv();
  assertStorageDriver();
  initFirebaseAdmin();
  await connectDatabase();
  const createdCategories = await ensureDefaultCategories();
  if (createdCategories) console.log(`[api] ${createdCategories} categoria(s) padrão criada(s).`);

  createApp().listen(env.port, () => {
    console.log(`[api] Ricardo Tavares (API) rodando em http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

start().catch((err) => {
  console.error(`[api] Falha ao iniciar: ${err.message}`);
  process.exit(1);
});
