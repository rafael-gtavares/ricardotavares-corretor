import { env } from "../../config/env.js";
import { UPLOADS_DIR, UPLOADS_PUBLIC_PATH } from "../../config/storage.js";
import { createLocalStorageProvider } from "./localStorageProvider.js";

// Fábrica de providers de armazenamento.
//
// Para migrar para o Cloudinary: crie `cloudinaryProvider.js` com a mesma
// interface ({ name, save(buffer, { key, contentType }), remove(key) }) e
// registre-o aqui. Nenhum controller, rota ou regra de negócio muda.
const factories = {
  local: () => createLocalStorageProvider({ rootDir: UPLOADS_DIR, publicPath: UPLOADS_PUBLIC_PATH }),
};

const instances = new Map();

export function getStorageProvider(name = env.storageDriver) {
  if (!instances.has(name)) {
    const factory = factories[name];
    if (!factory) {
      throw new Error(
        `Provider de armazenamento "${name}" não está implementado. ` +
          'Use STORAGE_DRIVER=local ou implemente o provider (ver README, seção "Cloudinary").'
      );
    }
    instances.set(name, factory());
  }
  return instances.get(name);
}

// Usado no boot para falhar cedo se STORAGE_DRIVER estiver inválido.
export function assertStorageDriver() {
  getStorageProvider();
}
