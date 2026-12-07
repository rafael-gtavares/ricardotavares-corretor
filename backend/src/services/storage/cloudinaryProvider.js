import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

// Provider de armazenamento no Cloudinary.
//
// A chave lógica recebida (ex.: properties/<id>/<uuid>.webp) vira:
//   folder    = <CLOUDINARY_FOLDER>/properties/<id>
//   public_id = <uuid>            (sem extensão: o Cloudinary guarda o formato)
// Funciona nos dois modos de pasta da conta (fixed e dynamic folders): o
// `public_id` final devolvido pelo Cloudinary é o que fica salvo em
// `storageKey` e é usado depois para remover o arquivo.
//
// `uploader` pode ser injetado nos testes; o padrão é o SDK oficial.
export function createCloudinaryProvider({ cloudName, apiKey, apiSecret, folder = "", uploader = cloudinary.uploader }) {
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "STORAGE_DRIVER=cloudinary exige CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET."
    );
  }

  // Credenciais por chamada (sem config global do SDK).
  const credentials = { cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true };
  const baseFolder = String(folder).replace(/^\/+|\/+$/g, "");

  function splitKey(key) {
    const normalized = String(key || "").replace(/\\/g, "/");
    if (!normalized || normalized.startsWith("/") || normalized.split("/").includes("..")) {
      throw new Error(`Chave de armazenamento inválida: ${key}`);
    }
    const dir = path.posix.dirname(normalized);
    const publicId = path.posix.basename(normalized, path.posix.extname(normalized));
    const targetFolder = [baseFolder, dir === "." ? "" : dir].filter(Boolean).join("/");
    return { folder: targetFolder, publicId };
  }

  function upload(buffer, options) {
    return new Promise((resolve, reject) => {
      const stream = uploader.upload_stream(options, (err, result) => (err ? reject(err) : resolve(result)));
      stream.end(buffer);
    });
  }

  return {
    name: "cloudinary",

    async save(buffer, { key }) {
      const { folder: targetFolder, publicId } = splitKey(key);
      let result;
      try {
        result = await upload(buffer, {
          ...credentials,
          resource_type: "image",
          folder: targetFolder || undefined,
          public_id: publicId,
          overwrite: false,
          unique_filename: false,
          use_filename: false,
        });
      } catch (err) {
        throw new Error(`Falha ao enviar imagem ao Cloudinary: ${err?.message || err}`);
      }
      if (!result?.secure_url || !result?.public_id) {
        throw new Error("Resposta inesperada do Cloudinary ao enviar imagem.");
      }
      return { url: result.secure_url, storageKey: result.public_id, provider: "cloudinary" };
    },

    async remove(storageKey) {
      if (!storageKey) return;
      const result = await uploader.destroy(storageKey, { ...credentials, resource_type: "image", invalidate: true });
      // "not found" = já removido; mesmo comportamento do provider local (ENOENT).
      if (result?.result !== "ok" && result?.result !== "not found") {
        throw new Error(`Cloudinary não removeu ${storageKey}: ${result?.result ?? "sem resposta"}`);
      }
    },
  };
}
