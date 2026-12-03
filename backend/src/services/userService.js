import { User } from "../model/User.js";

// Cria/atualiza o perfil local do usuário autenticado (sem senha) e
// registra o último acesso. Chamado em GET /api/auth/me.
export async function syncUserProfile(auth) {
  const user = await User.findOneAndUpdate(
    { firebaseUid: auth.uid },
    {
      $set: { email: auth.email, role: auth.role, lastLoginAt: new Date(), ...(auth.name ? { name: auth.name } : {}) },
      $setOnInsert: { firebaseUid: auth.uid },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();
  return { _id: user._id, uid: user.firebaseUid, email: user.email, name: user.name, role: user.role };
}

// Id do perfil local, para preencher createdBy/updatedBy.
export async function resolveUserId(auth) {
  if (!auth?.uid) return undefined;
  const user = await User.findOne({ firebaseUid: auth.uid }).select("_id").lean();
  if (user) return user._id;
  return (await syncUserProfile(auth))._id;
}
