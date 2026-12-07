import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "../config/env.js";
import { Property } from "../model/Property.js";
import { PUBLIC_SEARCH_STATUSES } from "../constants/propertyEnums.js";
import { codeFromSlug } from "./propertyQueryService.js";
import { coverOf } from "../helpers/propertySerializer.js";

// SEO do lado do servidor.
// Uma SPA não entrega meta tags por imóvel para robôs que não executam JS
// (WhatsApp, Facebook, LinkedIn). Quando o Express serve o build do frontend
// (SERVE_FRONTEND=true), as páginas /imoveis/:slug recebem title, description,
// Open Graph e JSON-LD já no HTML.

const here = path.dirname(fileURLToPath(import.meta.url));
export const FRONTEND_DIST = path.resolve(here, "..", "..", "..", "frontend", "dist");

const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const STATIC_PATHS = ["/", "/imoveis", "/sobre", "/contato", "/privacidade"];

let templateCache = null;

export async function loadTemplate() {
  if (!templateCache) templateCache = await fs.readFile(path.join(FRONTEND_DIST, "index.html"), "utf8");
  return templateCache;
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const absoluteUrl = (url) => (!url ? "" : /^https?:\/\//.test(url) ? url : `${env.publicApiUrl}${url}`);

const formatBRL = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);

export function buildPropertyMeta(property) {
  const location = `${property.address.neighborhood}, ${property.address.city} - ${property.address.state}`;
  const price = `${formatBRL(property.price)}${property.purpose === "aluguel" ? "/mês" : ""}`;
  const url = `${env.frontendUrl}/imoveis/${property.slug}`;
  const image = absoluteUrl(coverOf(property.images)?.url);
  const description = `${property.purpose === "aluguel" ? "Aluguel" : "Venda"} · ${location} · ${price}. ${property.description}`
    .replace(/\s+/g, " ")
    .slice(0, 160);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description.slice(0, 500),
    url,
    image: image || undefined,
    datePosted: property.createdAt,
    identifier: property.code,
    offers: { "@type": "Offer", price: property.price, priceCurrency: "BRL" },
    address: {
      "@type": "PostalAddress",
      addressLocality: property.address.city,
      addressRegion: property.address.state,
      addressCountry: "BR",
    },
  };

  return { title: `${property.title} | ${property.code} | Ricardo Tavares`, description, url, image, jsonLd };
}

export function renderHead({ title, description, url, image, jsonLd }) {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Ricardo Tavares" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : "",
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    // JSON-LD: "<" escapado para não fechar a tag <script>.
    jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : "",
  ];
  return `<!--seo:start-->${tags.filter(Boolean).join("\n    ")}<!--seo:end-->`;
}

// HTML da SPA para a URL pedida, com meta tags do imóvel quando aplicável.
export async function renderSpaHtml(pathname) {
  const template = await loadTemplate();
  const match = pathname.match(/^\/imoveis\/([^/]+)\/?$/);
  if (!match) return template;

  const code = codeFromSlug(match[1]);
  if (!code) return template;
  const property = await Property.findOne({ code })
    .select("code slug title description price purpose address images createdAt")
    .lean();
  if (!property) return template;

  return template.replace(SEO_BLOCK, renderHead(buildPropertyMeta(property)));
}

export async function buildSitemap() {
  const properties = await Property.find({ status: { $in: PUBLIC_SEARCH_STATUSES } })
    .select("slug updatedAt")
    .sort({ updatedAt: -1 })
    .lean();

  const urls = [
    ...STATIC_PATHS.map((p) => ({ loc: `${env.frontendUrl}${p}` })),
    ...properties.map((p) => ({ loc: `${env.frontendUrl}/imoveis/${p.slug}`, lastmod: p.updatedAt.toISOString() })),
  ];
  const body = urls
    .map((u) => `  <url><loc>${escapeHtml(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function buildRobots() {
  return `User-agent: *\nDisallow: /admin\nAllow: /\n\nSitemap: ${env.frontendUrl}/sitemap.xml\n`;
}
