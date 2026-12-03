// Popula o banco de DESENVOLVIMENTO com dados de demonstração.
//   npm run seed            → banco cujo nome contém dev/test/local/seed
//   npm run seed -- --force → ignora a checagem do nome do banco (nunca em produção)
import mongoose from "mongoose";
import { assertEnv, env } from "../src/config/env.js";
import { connectDatabase } from "../src/config/database.js";
import { assertStorageDriver } from "../src/services/storage/index.js";
import { checkSeedAllowed } from "./seed/guards.js";
import { runSeed } from "./seed/runSeed.js";

const force = process.argv.includes("--force");

async function main() {
  if (env.nodeEnv === "production") throw new Error("NODE_ENV=production: o seed nunca roda em produção.");
  assertEnv();
  assertStorageDriver();
  await connectDatabase();

  const dbName = mongoose.connection.name;
  const check = checkSeedAllowed({ nodeEnv: env.nodeEnv, dbName, force });
  if (!check.allowed) throw new Error(check.reason);

  console.log(`[seed] Banco alvo: "${dbName}" (${mongoose.connection.host}). Nenhum dado existente será apagado.`);
  const result = await runSeed({ log: (msg) => console.log(msg) });

  console.log("\n[seed] Concluído:");
  console.log(`  Categorias criadas:  ${result.categoriesCreated}`);
  console.log(`  Imóveis criados:     ${result.properties.created} (já existentes: ${result.properties.skipped})`);
  console.log(`  Fotos processadas:   ${result.properties.images}`);
  console.log(`  Contatos criados:    ${result.leadsCreated}`);
  console.log(`  Depoimentos criados: ${result.testimonialsCreated}`);
}

main()
  .catch((err) => {
    console.error(`[seed] Abortado: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
