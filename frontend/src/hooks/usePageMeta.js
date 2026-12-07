import { useEffect } from "react";
import { site } from "../config/site";

const DEFAULT_TITLE = "Ricardo Tavares | Corretor de imóveis em Niterói e Rio de Janeiro";
const DEFAULT_DESCRIPTION =
  "Imóveis à venda e para alugar em Niterói, Rio de Janeiro e região, com atendimento personalizado do corretor Ricardo Tavares.";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = href;
}

// Atualiza title, description, canonical e Open Graph da página.
// Observação: robôs que não executam JavaScript (WhatsApp, Facebook) só
// enxergam as meta tags injetadas pelo backend (ver backend/src/services/seoService.js).
export function usePageMeta({ title, description, image, path, noindex = false } = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${site.name}` : DEFAULT_TITLE;
    const desc = description || DEFAULT_DESCRIPTION;
    const url = `${site.url}${path ?? window.location.pathname}`;

    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : null);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", image || null);
    setCanonical(url);
  }, [title, description, image, path, noindex]);
}
