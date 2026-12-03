// Verificações de segurança antes de o seed alterar um banco.
// Função pura (testada em tests/seed.test.js).
const SAFE_DB_NAME = /(dev|test|local|seed)/i;

export function checkSeedAllowed({ nodeEnv, dbName, force = false }) {
  if (nodeEnv === "production") {
    return { allowed: false, reason: "NODE_ENV=production: o seed nunca roda em produção." };
  }
  if (!dbName) {
    return { allowed: false, reason: "Não foi possível identificar o nome do banco." };
  }
  if (!SAFE_DB_NAME.test(dbName) && !force) {
    return {
      allowed: false,
      reason:
        `O banco "${dbName}" não parece de desenvolvimento (o nome deve conter dev, test, local ou seed). ` +
        "Se tem certeza, rode novamente com --force.",
    };
  }
  return { allowed: true };
}
