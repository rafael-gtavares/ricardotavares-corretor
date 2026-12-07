// URLs de imagem relativas (/uploads/...) são servidas pela API.
// VITE_ASSETS_URL permite apontar para outra origem em produção.
const assetsBase = (import.meta.env.VITE_ASSETS_URL || "").replace(/\/+$/, "");

export function resolveImageUrl(url) {
  if (!url) return null;
  return /^https?:\/\//.test(url) ? url : `${assetsBase}${url}`;
}
