import { env } from "../../config/env.js";
import { UPLOADS_DIR, UPLOADS_PUBLIC_PATH } from "../../config/storage.js";
import { createLocalStorageProvider } from "./localStorageProvider.js";
import { createCloudinaryProvider } from "./cloudinaryProvider.js";

// Fábrica de providers de armazenamento. Todos seguem a mesma interface
// ({ name, save(buffer, { key, contentType }), remove(key) }); nenhum
// controller, rota ou regra de negócio conhece o provider.
//
// O `local` continua registrado mesmo com STORAGE_DRIVER=cloudinary:
// imagens antigas guardam provider "local" e precisam continuar removíveis.
const factories = {
  local: () => createLocalStorageProvider({ rootDir: UPLOADS_DIR, publicPath: UPLOADS_PUBLIC_PATH }),
  cloudinary: () => createCloudinaryProvider(env.cloudinary),
};

const instances = new Map();

export function getStorageProvider(name = env.storageDriver) {
  if (!instances.has(name)) {
    const factory = factories[name];
    if (!factory) {
      throw new Error(
        `Provider de armazenamento "${name}" não está implementado. ` +
          `Use um destes: ${Object.keys(factories).join(", ")}.`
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
