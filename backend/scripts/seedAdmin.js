// Provisiona o administrador do painel via Firebase custom claim.
//   1. Crie o usuário no Console do Firebase (Authentication).
//   2. Defina ADMIN_EMAIL no backend/.env.
//   3. npm run seed:admin
// Pode ser usado em produção (não cria dados fictícios).
import mongoose from "mongoose";
import { assertEnv, env } from "../src/config/env.js";
import { connectDatabase } from "../src/config/database.js";
import { initFirebaseAdmin } from "../src/config/firebase.js";
import { provisionAdmin } from "./seed/provisionAdmin.js";

async function main() {
  assertEnv();
  const admin = initFirebaseAdmin();
  if (!admin) throw new Error("Firebase Admin não configurado (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).");
  await connectDatabase();

  const email = process.argv.find((a) => a.startsWith("--email="))?.slice(8) || env.adminEmail;
  const { status, uid } = await provisionAdmin(admin.auth(), email);
  if (status === "granted") {
    console.log(`[admin] Papel "admin" concedido a ${email} (uid ${uid}).`);
    console.log("[admin] Se o usuário já estiver logado, ele precisa sair e entrar novamente para atualizar o token.");
  } else {
    console.log(`[admin] ${email} já é administrador. Nada foi alterado.`);
  }
}

main()
  .catch((err) => {
    console.error(`[admin] Abortado: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
