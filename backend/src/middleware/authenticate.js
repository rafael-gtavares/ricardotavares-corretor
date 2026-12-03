import { initFirebaseAdmin } from "../config/firebase.js";
import { AppError } from "../helpers/AppError.js";

// AUTENTICAÇÃO: confirma quem é o usuário validando o Firebase ID Token
// enviado em "Authorization: Bearer <token>". Não decide permissões —
// isso é papel do middleware authorize.
export async function authenticate(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) throw AppError.unauthorized();

  const admin = initFirebaseAdmin();
  if (!admin) throw AppError.unavailable("Autenticação indisponível: Firebase Admin não configurado.");

  let decoded;
  try {
    // checkRevoked = true: tokens de usuários desativados/revogados são recusados.
    decoded = await admin.auth().verifyIdToken(token, true);
  } catch {
    throw AppError.unauthorized("Sessão inválida ou expirada. Faça login novamente.");
  }

  req.auth = {
    uid: decoded.uid,
    email: decoded.email || null,
    name: decoded.name || null,
    role: decoded.role || null,
  };
  next();
}
