import { assertEnv, env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import { initFirebaseAdmin } from "./config/firebase.js";
import { assertStorageDriver } from "./services/storage/index.js";
import { createApp } from "./app.js";

process.on("unhandledRejection", (reason) => {
  console.error("[processo] Promise rejeitada sem tratamento:", reason);
});

async function start() {
  assertEnv();
  assertStorageDriver();
  initFirebaseAdmin();
  await connectDatabase();

  createApp().listen(env.port, () => {
    console.log(`[api] RT Imóveis rodando em http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

start().catch((err) => {
  console.error(`[api] Falha ao iniciar: ${err.message}`);
  process.exit(1);
});
