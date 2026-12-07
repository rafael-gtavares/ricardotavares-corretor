import { createContext, useContext } from "react";

// Contexto separado do Provider para manter o Fast Refresh do Vite funcionando.
export const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return ctx;
}
