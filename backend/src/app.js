import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env, isProduction } from "./config/env.js";
import { UPLOADS_DIR, UPLOADS_PUBLIC_PATH } from "./config/storage.js";
import apiRoutes from "./routes/index.js";
import seoRoutes from "./routes/seoRoutes.js";
import { rateLimit } from "./middleware/rateLimit.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { renderSpa } from "./controller/seoController.js";
import { FRONTEND_DIST } from "./services/seoService.js";

// Monta o app Express sem abrir porta nem conectar ao banco (reutilizado nos testes).
export function createApp() {
  const app = express();

  if (isProduction) app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      // As imagens de /uploads são exibidas pelo frontend em outra origem no dev.
      crossOriginResourcePolicy: { policy: "cross-origin" },
      // A CSP padrão do helmet bloquearia o build do Vite servido por aqui.
      contentSecurityPolicy: false,
    })
  );
  app.use(
    cors({
      origin: isProduction ? env.frontendUrl : true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(express.json({ limit: "100kb" }));

  app.use(
    UPLOADS_PUBLIC_PATH,
    express.static(UPLOADS_DIR, { maxAge: "30d", immutable: true, index: false, fallthrough: false })
  );

  app.use("/api", rateLimit({ windowMs: 60_000, max: 300 }), apiRoutes);
  app.use(seoRoutes);
  app.use("/api", notFound);

  // Produção com frontend servido pelo Express (SEO por imóvel).
  if (env.serveFrontend) {
    app.use(express.static(FRONTEND_DIST, { index: false, maxAge: "7d" }));
    app.get("/{*path}", renderSpa);
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
