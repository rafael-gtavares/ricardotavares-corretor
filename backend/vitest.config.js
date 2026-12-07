import os from "node:os";
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.js"],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
    env: {
      NODE_ENV: "test",
      MONGODB_URI: "mongodb://memory/rt-imoveis-test",
      FRONTEND_URL: "http://localhost:5173",
      PUBLIC_API_URL: "http://localhost:4000",
      // Uploads dos testes vão para uma pasta temporária, nunca para backend/uploads.
      UPLOADS_DIR: path.join(os.tmpdir(), "rt-imoveis-test-uploads"),
      // Testes nunca enviam arquivos ao Cloudinary, mesmo se o .env local usar cloudinary.
      STORAGE_DRIVER: "local",
    },
  },
});
