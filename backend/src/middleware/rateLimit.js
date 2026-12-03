import { sendError } from "../helpers/response.js";

// Rate limit em memória, por IP, sem dependências externas.
// Suficiente para uma única instância; com várias instâncias, troque por
// um limitador compartilhado (ex.: Redis).
export function rateLimit({ windowMs = 60_000, max = 20, message } = {}) {
  const hits = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs).unref();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      res.set("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return sendError(res, 429, message || "Muitas requisições. Aguarde um instante e tente novamente.");
    }
    next();
  };
}
