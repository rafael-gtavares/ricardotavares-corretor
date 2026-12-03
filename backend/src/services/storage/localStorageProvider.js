import fs from "node:fs/promises";
import path from "node:path";

// Provider de armazenamento em disco local (backend/uploads).
// Os arquivos são servidos pelo Express em /uploads (ver app.js).
export function createLocalStorageProvider({ rootDir, publicPath }) {
  // Impede que uma chave escape da pasta de uploads (path traversal).
  function resolveKey(key) {
    const target = path.resolve(rootDir, key);
    if (!target.startsWith(rootDir + path.sep)) throw new Error(`Chave de armazenamento inválida: ${key}`);
    return target;
  }

  return {
    name: "local",

    async save(buffer, { key }) {
      const target = resolveKey(key);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target, buffer);
      return { url: `${publicPath}/${key}`, storageKey: key, provider: "local" };
    },

    async remove(key) {
      try {
        await fs.unlink(resolveKey(key));
      } catch (err) {
        if (err.code !== "ENOENT") throw err;
      }
    },
  };
}
