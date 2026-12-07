import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Configuração PÚBLICA do app Web do Firebase (não é segredo).
// A validação dos tokens acontece no backend com o Firebase Admin SDK.
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

// Sem configuração, o site público funciona normalmente e o login informa o problema.
export const auth = isFirebaseConfigured ? getAuth(initializeApp(config)) : null;
