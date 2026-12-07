import { useCallback, useEffect, useMemo, useState } from "react";
import { onIdTokenChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from "firebase/auth";
import { auth, isFirebaseConfigured } from "../config/firebase";
import { AuthContext } from "./AuthContext";
import { registerAuthSession } from "../api/httpClient";

// Papéis com acesso ao painel. ESPELHO de backend/src/constants/roles.js (PANEL_ROLES).
const PANEL_ROLES = ["admin"];

const FIREBASE_ERRORS = {
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/user-disabled": "Este usuário foi desativado.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
  "auth/network-request-failed": "Falha de conexão. Verifique sua internet.",
};

const translate = (err) => new Error(FIREBASE_ERRORS[err?.code] || "Não foi possível concluir a operação.");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  // Provider usado somente no painel (/admin), carregado sob demanda.
  // A sessão persiste conforme o Firebase (local). O papel vem da custom claim
  // do token — o backend revalida tudo a cada requisição.
  useEffect(() => {
    if (!auth) return undefined;
    return onIdTokenChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }
      const token = await firebaseUser.getIdTokenResult();
      setUser(firebaseUser);
      setRole(token.claims.role || null);
      setLoading(false);
    });
  }, []);

  // Conecta a sessão Firebase ao cliente HTTP (token nas requisições protegidas).
  useEffect(() => {
    if (!auth) return undefined;
    return registerAuthSession({
      getToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
      onUnauthorized: () => signOut(auth).catch(() => {}),
    });
  }, []);

  const login = useCallback(async (email, password) => {
    if (!auth) throw new Error("Login indisponível: Firebase não configurado.");
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      // Força um token novo para refletir claims recém-concedidas.
      const token = await credential.user.getIdTokenResult(true);
      return token.claims.role || null;
    } catch (err) {
      throw translate(err);
    }
  }, []);

  const logout = useCallback(() => (auth ? signOut(auth) : Promise.resolve()), []);

  const resetPassword = useCallback(async (email) => {
    if (!auth) throw new Error("Firebase não configurado.");
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      throw translate(err);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      role,
      loading,
      isConfigured: isFirebaseConfigured,
      canAccessPanel: Boolean(user && PANEL_ROLES.includes(role)),
      login,
      logout,
      resetPassword,
    }),
    [user, role, loading, login, logout, resetPassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
