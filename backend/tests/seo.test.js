import { describe, expect, it } from "vitest";
import { api, createCategory, createPropertyViaApi } from "./helpers.js";
import { buildPropertyMeta, escapeHtml, renderHead } from "../src/services/seoService.js";

describe("SEO", () => {
  it("sitemap.xml lista páginas e imóveis disponíveis", async () => {
    const category = await createCategory("apartamento");
    const property = await createPropertyViaApi(category._id);
    const res = await api().get("/sitemap.xml");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/xml/);
    expect(res.text).toContain(`http://localhost:5173/imoveis/${property.slug}`);
    expect(res.text).toContain("<loc>http://localhost:5173/sobre</loc>");
  });

  it("robots.txt bloqueia o painel", async () => {
    const res = await api().get("/robots.txt");
    expect(res.text).toContain("Disallow: /admin");
  });

  it("meta tags escapam HTML e montam Open Graph", () => {
    const meta = buildPropertyMeta({
      code: "RT-0001",
      slug: "apto-rt-0001",
      title: 'Apto <script>alert("x")</script>',
      description: "Descrição",
      price: 500000,
      purpose: "venda",
      address: { neighborhood: "Icaraí", city: "Niterói", state: "RJ" },
      images: [{ url: "/uploads/a.webp", thumbUrl: "/uploads/a-thumb.webp", order: 0, isCover: true }],
      createdAt: new Date(),
    });
    const head = renderHead(meta);
    expect(head).not.toContain("<script>alert");
    expect(head).toContain('og:image" content="http://localhost:4000/uploads/a.webp"');
    expect(head).toContain('og:url" content="http://localhost:5173/imoveis/apto-rt-0001"');
    expect(escapeHtml(`"<&>'`)).toBe("&quot;&lt;&amp;&gt;&#39;");
  });
});
