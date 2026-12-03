import * as seoService from "../services/seoService.js";

// GET /sitemap.xml
export async function getSitemap(req, res) {
  res.type("application/xml").set("Cache-Control", "public, max-age=3600");
  return res.send(await seoService.buildSitemap());
}

// GET /robots.txt
export function getRobots(req, res) {
  return res.type("text/plain").send(seoService.buildRobots());
}

// Fallback da SPA (somente com SERVE_FRONTEND=true).
export async function renderSpa(req, res) {
  res.set("Cache-Control", "no-cache");
  return res.type("html").send(await seoService.renderSpaHtml(req.path));
}
