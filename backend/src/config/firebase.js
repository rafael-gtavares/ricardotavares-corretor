import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "./env.js";

// Firebase Admin SDK — usado SOMENTE no backend para validar os ID Tokens
// enviados pelo painel e para gerenciar custom claims (papéis).
// As credenciais vêm do .env do backend e nunca vão para o frontend.

// Objeto com o formato { auth() }, usado pelo middleware, pelos scripts
// e substituído por um mock nos testes.
const admin = { auth: () => getAuth() };

// Normaliza a chave privada colada em painéis de hospedagem: remove aspas,
// converte "\n" literais em quebras de linha e descarta "\r".
export function normalizePrivateKey(raw) {
  let key = String(raw ?? "").trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1).trim();
  }
  return key.replace(/\\r/g, "").replace(/\\n/g, "\n").replace(/\r/g, "").trim() + "\n";
}

let initError = null;

// Retorna o admin inicializado ou null quando não há credenciais válidas.
// Sem credenciais o site público continua funcionando; apenas as rotas
// administrativas respondem 503.
export function initFirebaseAdmin() {
  if (getApps().length) return admin;
  if (initError) return null;

  const { projectId, clientEmail, privateKey } = env.firebase;
  if (!projectId || !clientEmail || !privateKey) {
    console.warn(
      "[firebase] Credenciais do Firebase Admin não configuradas. O painel administrativo " +
        "ficará indisponível até definir FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL e FIREBASE_PRIVATE_KEY."
    );
    return null;
  }

  try {
    initializeApp({ credential: cert({ projectId, clientEmail, privateKey: normalizePrivateKey(privateKey) }) });
    return admin;
  } catch (err) {
    initError = err;
    console.error(`[firebase] Falha ao iniciar o Firebase Admin: ${err.message}`);
    return null;
  }
}

export default admin;
