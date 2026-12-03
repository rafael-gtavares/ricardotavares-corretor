import mongoose from "mongoose";
import { ALL_ROLES } from "../constants/roles.js";

// Perfil dos usuários do painel. A autenticação é do Firebase (não há senha
// aqui) e o papel efetivo é a custom claim do token; `role` é só um espelho
// para exibição e auditoria.
const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true },
    email: { type: String, trim: true, lowercase: true },
    name: { type: String, trim: true },
    role: { type: String, enum: [...ALL_ROLES, null], default: null },
    active: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
