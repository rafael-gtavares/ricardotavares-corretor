import "dotenv/config";

// Configuração central lida do ambiente. Nenhum outro módulo deve ler
// process.env diretamente — importe `env` daqui.

const trimSlash = (value) => String(value || "").replace(/\/+$/, "");

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 4000,
  frontendUrl: trimSlash(process.env.FRONTEND_URL || "http://localhost:5173"),
  publicApiUrl: trimSlash(process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 4000}`),
  mongoUri: process.env.MONGODB_URI || "",
  storageDriver: (process.env.STORAGE_DRIVER || "local").toLowerCase(),
  serveFrontend: process.env.SERVE_FRONTEND === "true",
  // Pasta física dos uploads locais (padrão: backend/uploads). Útil em testes.
  uploadsDir: process.env.UPLOADS_DIR || "",
  adminEmail: process.env.ADMIN_EMAIL || "",
  // Usado somente com STORAGE_DRIVER=cloudinary.
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    // Pasta raiz das fotos na conta (permite separar dev e produção).
    folder: process.env.CLOUDINARY_FOLDER || "rt-imoveis",
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || "",
    privateKey: process.env.FIREBASE_PRIVATE_KEY || "",
  },
};

export const isProduction = env.nodeEnv === "production";
export const isTest = env.nodeEnv === "test";

// Variáveis sem as quais a API não pode subir.
const REQUIRED = [["MONGODB_URI", env.mongoUri]];
const REQUIRED_IN_PRODUCTION = [
  ["FIREBASE_PROJECT_ID", env.firebase.projectId],
  ["FIREBASE_CLIENT_EMAIL", env.firebase.clientEmail],
  ["FIREBASE_PRIVATE_KEY", env.firebase.privateKey],
  ["FRONTEND_URL", process.env.FRONTEND_URL],
  ["PUBLIC_API_URL", process.env.PUBLIC_API_URL],
];

const REQUIRED_FOR_CLOUDINARY = [
  ["CLOUDINARY_CLOUD_NAME", env.cloudinary.cloudName],
  ["CLOUDINARY_API_KEY", env.cloudinary.apiKey],
  ["CLOUDINARY_API_SECRET", env.cloudinary.apiSecret],
];

export function assertEnv() {
  const checks = isProduction ? [...REQUIRED, ...REQUIRED_IN_PRODUCTION] : [...REQUIRED];
  if (env.storageDriver === "cloudinary") checks.push(...REQUIRED_FOR_CLOUDINARY);
  const missing = checks.filter(([, value]) => !value).map(([name]) => name);
  if (missing.length) {
    throw new Error(`Variáveis de ambiente obrigatórias ausentes: ${missing.join(", ")}`);
  }
}
