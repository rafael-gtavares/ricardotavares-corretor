// Categorias iniciais da plataforma. Garantidas no boot do servidor e pelo
// seed (upsert sem sobrescrever edições feitas pelo painel).
export const DEFAULT_CATEGORIES = [
  { slug: "casa", name: "Casa", fieldProfile: "residencial", order: 1 },
  { slug: "apartamento", name: "Apartamento", fieldProfile: "apartamento", order: 2 },
  { slug: "cobertura", name: "Cobertura", fieldProfile: "apartamento", order: 3 },
  { slug: "terreno", name: "Terreno", fieldProfile: "terreno", order: 4 },
  { slug: "imovel-comercial", name: "Imóvel comercial", fieldProfile: "comercial", order: 5 },
  { slug: "sitio-chacara", name: "Sítio ou chácara", fieldProfile: "rural", order: 6 },
];
