import { getStorageProvider } from "./index.js";

// Contrato de armazenamento usado pelo resto da aplicação.
// Não importe providers diretamente — use estas funções.

/**
 * Salva um arquivo no provider ativo.
 * @param {Buffer} buffer
 * @param {{ key: string, contentType: string }} options  key = caminho lógico (ex.: properties/<id>/<arquivo>.webp)
 * @returns {Promise<{ url: string, storageKey: string, provider: string }>}
 */
export function saveFile(buffer, options) {
  return getStorageProvider().save(buffer, options);
}

/**
 * Remove um arquivo do provider em que ele foi salvo (registrado em cada imagem),
 * o que mantém removíveis arquivos antigos mesmo após trocar de provider.
 */
export function removeFile(storageKey, providerName) {
  return getStorageProvider(providerName).remove(storageKey);
}
