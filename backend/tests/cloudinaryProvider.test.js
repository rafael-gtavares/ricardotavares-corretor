import { describe, expect, it, vi } from "vitest";
import { createCloudinaryProvider } from "../src/services/storage/cloudinaryProvider.js";

const credentials = { cloudName: "demo", apiKey: "123", apiSecret: "segredo", folder: "rt-imoveis" };

// Uploader falso com a mesma forma do SDK (upload_stream + destroy), sem rede.
function fakeUploader({ uploadError, uploadResult, destroyResult = { result: "ok" } } = {}) {
  const calls = { uploads: [], destroys: [] };
  const uploader = {
    upload_stream: vi.fn((options, callback) => ({
      end(buffer) {
        calls.uploads.push({ options, buffer });
        if (uploadError) return callback(uploadError);
        const publicId = options.folder ? `${options.folder}/${options.public_id}` : options.public_id;
        callback(null, uploadResult ?? { public_id: publicId, secure_url: `https://res.cloudinary.com/demo/image/upload/v1/${publicId}.webp` });
      },
    })),
    destroy: vi.fn(async (publicId, options) => {
      calls.destroys.push({ publicId, options });
      return destroyResult;
    }),
  };
  return { uploader, calls };
}

describe("provider de armazenamento Cloudinary", () => {
  it("exige as três credenciais", () => {
    expect(() => createCloudinaryProvider({ ...credentials, apiSecret: "" })).toThrow(/CLOUDINARY_API_SECRET/);
  });

  it("envia o buffer na pasta derivada da chave e devolve url https e public_id", async () => {
    const { uploader, calls } = fakeUploader();
    const provider = createCloudinaryProvider({ ...credentials, uploader });
    const buffer = Buffer.from("webp");

    const saved = await provider.save(buffer, { key: "properties/abc/foto-1.webp", contentType: "image/webp" });

    expect(saved).toEqual({
      url: "https://res.cloudinary.com/demo/image/upload/v1/rt-imoveis/properties/abc/foto-1.webp",
      storageKey: "rt-imoveis/properties/abc/foto-1",
      provider: "cloudinary",
    });
    expect(calls.uploads[0].buffer).toBe(buffer);
    expect(calls.uploads[0].options).toMatchObject({
      folder: "rt-imoveis/properties/abc",
      public_id: "foto-1",
      resource_type: "image",
      overwrite: false,
      cloud_name: "demo",
      api_key: "123",
      api_secret: "segredo",
    });
  });

  it("guarda o public_id que o Cloudinary devolver (modo dynamic folders)", async () => {
    const { uploader } = fakeUploader({ uploadResult: { public_id: "foto-1", secure_url: "https://res.cloudinary.com/x.webp" } });
    const provider = createCloudinaryProvider({ ...credentials, uploader });
    const saved = await provider.save(Buffer.from("x"), { key: "properties/abc/foto-1.webp" });
    expect(saved.storageKey).toBe("foto-1");
  });

  it("recusa chaves com path traversal", async () => {
    const { uploader } = fakeUploader();
    const provider = createCloudinaryProvider({ ...credentials, uploader });
    await expect(provider.save(Buffer.from("x"), { key: "../fora.webp" })).rejects.toThrow(/inválida/);
    expect(uploader.upload_stream).not.toHaveBeenCalled();
  });

  it("propaga falha de envio com mensagem clara", async () => {
    const { uploader } = fakeUploader({ uploadError: new Error("Invalid Signature") });
    const provider = createCloudinaryProvider({ ...credentials, uploader });
    await expect(provider.save(Buffer.from("x"), { key: "properties/a/b.webp" })).rejects.toThrow(
      /Cloudinary: Invalid Signature/
    );
  });

  it("remove pelo public_id e tolera arquivo já inexistente", async () => {
    const ok = fakeUploader();
    await createCloudinaryProvider({ ...credentials, uploader: ok.uploader }).remove("rt-imoveis/properties/a/b");
    expect(ok.calls.destroys[0]).toMatchObject({
      publicId: "rt-imoveis/properties/a/b",
      options: { resource_type: "image", invalidate: true },
    });

    const missing = fakeUploader({ destroyResult: { result: "not found" } });
    await expect(createCloudinaryProvider({ ...credentials, uploader: missing.uploader }).remove("x")).resolves.toBeUndefined();

    const failed = fakeUploader({ destroyResult: { result: "error" } });
    await expect(createCloudinaryProvider({ ...credentials, uploader: failed.uploader }).remove("x")).rejects.toThrow(
      /não removeu/
    );
  });
});

describe("registro do provider", () => {
  it("cloudinary está registrado e falha cedo sem credenciais", async () => {
    const { getStorageProvider } = await import("../src/services/storage/index.js");
    expect(() => getStorageProvider("cloudinary")).toThrow(/CLOUDINARY_CLOUD_NAME/);
    expect(() => getStorageProvider("s3")).toThrow(/local, cloudinary/);
  });
});
