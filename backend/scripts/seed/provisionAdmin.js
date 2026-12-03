import { User } from "../../src/model/User.js";
import { ROLES } from "../../src/constants/roles.js";

/**
 * Concede o papel de administrador a um usuário JÁ EXISTENTE no Firebase.
 * Não cria usuário nem senha e não sobrescreve um papel diferente já atribuído.
 * @returns {{ status: "granted" | "already-admin", uid: string }}
 */
export async function provisionAdmin(auth, email) {
  if (!email) throw new Error("Defina ADMIN_EMAIL no .env do backend.");

  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch (err) {
    if (err.code === "auth/user-not-found") {
      throw new Error(
        `Usuário ${email} não existe no Firebase Authentication. ` +
          "Crie-o no Console do Firebase (Authentication > Usuários > Adicionar usuário) e rode novamente."
      );
    }
    throw err;
  }

  const claims = user.customClaims || {};
  let status = "already-admin";
  if (claims.role && claims.role !== ROLES.ADMIN) {
    throw new Error(`O usuário já possui o papel "${claims.role}". Nada foi alterado.`);
  }
  if (claims.role !== ROLES.ADMIN) {
    await auth.setCustomUserClaims(user.uid, { ...claims, role: ROLES.ADMIN });
    status = "granted";
  }

  await User.updateOne(
    { firebaseUid: user.uid },
    {
      $set: { email: user.email, role: ROLES.ADMIN, ...(user.displayName ? { name: user.displayName } : {}) },
      $setOnInsert: { firebaseUid: user.uid },
    },
    { upsert: true }
  );
  return { status, uid: user.uid };
}
