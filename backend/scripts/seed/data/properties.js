// Imóveis FICTÍCIOS para o banco de desenvolvimento.
// Gerados de forma determinística (mesma saída a cada execução) para que o
// seed seja idempotente: cada imóvel tem um `seedKey` estável.

// PRNG determinístico (mulberry32).
function createRandom(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LOCATIONS = {
  urbanNiteroi: [
    { neighborhood: "Icaraí", city: "Niterói", zip: "24220" },
    { neighborhood: "Santa Rosa", city: "Niterói", zip: "24240" },
    { neighborhood: "Ingá", city: "Niterói", zip: "24210" },
    { neighborhood: "Boa Viagem", city: "Niterói", zip: "24210" },
    { neighborhood: "São Francisco", city: "Niterói", zip: "24360" },
  ],
  urbanRio: [
    { neighborhood: "Botafogo", city: "Rio de Janeiro", zip: "22250" },
    { neighborhood: "Tijuca", city: "Rio de Janeiro", zip: "20520" },
    { neighborhood: "Flamengo", city: "Rio de Janeiro", zip: "22210" },
    { neighborhood: "Copacabana", city: "Rio de Janeiro", zip: "22070" },
    { neighborhood: "Barra da Tijuca", city: "Rio de Janeiro", zip: "22640" },
  ],
  residential: [
    { neighborhood: "Piratininga", city: "Niterói", zip: "24350" },
    { neighborhood: "Itaipu", city: "Niterói", zip: "24340" },
    { neighborhood: "Camboinhas", city: "Niterói", zip: "24358" },
    { neighborhood: "Charitas", city: "Niterói", zip: "24370" },
    { neighborhood: "Recreio dos Bandeirantes", city: "Rio de Janeiro", zip: "22790" },
    { neighborhood: "Itaipuaçu", city: "Maricá", zip: "24937" },
  ],
  rural: [
    { neighborhood: "Itaipava", city: "Petrópolis", zip: "25745" },
    { neighborhood: "Ubatiba", city: "Maricá", zip: "24913" },
    { neighborhood: "Vargem Grande", city: "Rio de Janeiro", zip: "22785" },
    { neighborhood: "Vale das Videiras", city: "Petrópolis", zip: "25745" },
  ],
  commercial: [
    { neighborhood: "Centro", city: "Niterói", zip: "24020" },
    { neighborhood: "Centro", city: "Rio de Janeiro", zip: "20040" },
    { neighborhood: "Icaraí", city: "Niterói", zip: "24230" },
    { neighborhood: "Barra da Tijuca", city: "Rio de Janeiro", zip: "22631" },
  ],
};

const STREETS = [
  "Rua Gavião Peixoto",
  "Rua Moreira César",
  "Avenida Sete de Setembro",
  "Rua Mário Alves",
  "Estrada Francisco da Cruz Nunes",
  "Rua das Acácias",
  "Avenida das Américas",
  "Rua Voluntários da Pátria",
  "Rua Conde de Bonfim",
  "Estrada do Pião",
];

const AMENITIES = {
  condo: ["Piscina", "Academia", "Salão de festas", "Portaria 24h", "Playground", "Churrasqueira", "Elevador", "Bicicletário"],
  unit: ["Varanda", "Armários planejados", "Ar-condicionado", "Cozinha americana", "Vista para o mar", "Sol da manhã", "Dependência de empregada", "Piso porcelanato"],
  house: ["Piscina", "Quintal", "Área gourmet", "Churrasqueira", "Jardim", "Energia solar", "Portão eletrônico", "Closet", "Lareira"],
  land: ["Terreno plano", "Escritura definitiva", "Rua asfaltada", "Próximo à praia", "Condomínio fechado", "Pronto para construir"],
  commercial: ["Recepção", "Copa", "Ar central", "Gerador", "Acessibilidade", "Vaga para visitantes", "Fachada de vidro"],
  rural: ["Nascente", "Pomar", "Casa de caseiro", "Lago", "Piscina", "Área de mata", "Curral", "Poço artesiano"],
};

// Distribuição: [categoria, finalidade, status] — 48 imóveis no total.
// Vendidos só na venda; alugados só no aluguel.
const PLAN = [
  ...Array(7).fill(["apartamento", "venda"]),
  ...Array(7).fill(["apartamento", "aluguel"]),
  ...Array(7).fill(["casa", "venda"]),
  ...Array(4).fill(["casa", "aluguel"]),
  ...Array(5).fill(["cobertura", "venda"]),
  ...Array(1).fill(["cobertura", "aluguel"]),
  ...Array(6).fill(["terreno", "venda"]),
  ...Array(3).fill(["imovel-comercial", "venda"]),
  ...Array(3).fill(["imovel-comercial", "aluguel"]),
  ...Array(5).fill(["sitio-chacara", "venda"]),
];

// Índices (na ordem do PLAN) com status diferente de "disponivel".
const STATUS_OVERRIDES = {
  1: "vendido", 5: "reservado", 8: "alugado", 11: "alugado", 15: "vendido", 18: "reservado",
  22: "alugado", 26: "vendido", 30: "alugado", 32: "vendido", 36: "reservado", 40: "alugado",
  44: "vendido", 46: "reservado",
};
const FEATURED = new Set([0, 3, 9, 14, 16, 25, 27, 34, 38, 45]);

const pick = (rand, list) => list[Math.floor(rand() * list.length)];
const between = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));
const roundTo = (value, step) => Math.round(value / step) * step;
function sample(rand, list, count) {
  const copy = [...list];
  const out = [];
  while (out.length < count && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
}

const BUILDERS = {
  apartamento(rand, purpose) {
    const loc = pick(rand, rand() > 0.5 ? LOCATIONS.urbanNiteroi : LOCATIONS.urbanRio);
    const bedrooms = between(rand, 1, 4);
    const privateArea = roundTo(between(rand, 45, 70) + bedrooms * between(rand, 14, 24), 1);
    const suites = Math.min(bedrooms, between(rand, 0, 2));
    const price = purpose === "venda" ? roundTo(privateArea * between(rand, 7800, 13500), 5000) : roundTo(privateArea * between(rand, 38, 62), 100);
    const label = bedrooms === 1 ? "Apartamento de 1 quarto" : `Apartamento de ${bedrooms} quartos`;
    return {
      title: `${label} em ${loc.neighborhood}`,
      loc,
      features: { totalArea: privateArea + between(rand, 8, 20), builtArea: privateArea, bedrooms, suites, bathrooms: Math.max(1, suites + between(rand, 0, 1)), parkingSpaces: between(rand, 0, 2) },
      details: { privateArea, condoFee: roundTo(privateArea * between(rand, 9, 16), 10), iptu: roundTo(privateArea * between(rand, 2, 5), 10), floor: between(rand, 1, 18), floors: 1, furnished: purpose === "aluguel" ? rand() > 0.6 : undefined, acceptsFinancing: purpose === "venda" ? true : undefined },
      amenities: [...sample(rand, AMENITIES.unit, 3), ...sample(rand, AMENITIES.condo, 3)],
      price,
      description: `${label} com ${privateArea} m² de área privativa em ${loc.neighborhood}, ${loc.city}. Planta bem distribuída, sala para dois ambientes, cozinha funcional e ${suites ? `${suites} suíte(s)` : "banheiro social amplo"}. Prédio com boa infraestrutura, próximo a comércio, escolas e transporte.`,
      imageGroup: "apartamento",
    };
  },
  cobertura(rand, purpose) {
    const loc = pick(rand, [...LOCATIONS.urbanRio, ...LOCATIONS.urbanNiteroi]);
    const bedrooms = between(rand, 3, 5);
    const privateArea = between(rand, 180, 380);
    const price = purpose === "venda" ? roundTo(privateArea * between(rand, 9500, 15000), 10000) : roundTo(privateArea * between(rand, 45, 60), 100);
    return {
      title: `Cobertura duplex com ${bedrooms} quartos em ${loc.neighborhood}`,
      loc,
      features: { totalArea: privateArea + between(rand, 20, 60), builtArea: privateArea, bedrooms, suites: between(rand, 2, bedrooms), bathrooms: bedrooms + 1, parkingSpaces: between(rand, 2, 4) },
      details: { privateArea, condoFee: roundTo(privateArea * between(rand, 12, 20), 10), iptu: roundTo(privateArea * between(rand, 4, 8), 10), floor: between(rand, 8, 25), floors: 2, acceptsFinancing: purpose === "venda" ? true : undefined },
      amenities: ["Terraço", "Piscina privativa", "Churrasqueira", ...sample(rand, AMENITIES.condo, 3)],
      price,
      description: `Cobertura duplex de ${privateArea} m² em ${loc.neighborhood}. Terraço com piscina privativa e espaço gourmet, salas amplas integradas e suíte master com closet. Ideal para quem busca espaço, privacidade e vista aberta.`,
      imageGroup: "cobertura",
    };
  },
  casa(rand, purpose) {
    const loc = pick(rand, LOCATIONS.residential);
    const bedrooms = between(rand, 2, 5);
    const builtArea = between(rand, 90, 160) + bedrooms * between(rand, 20, 40);
    const landArea = builtArea + between(rand, 100, 600);
    const price = purpose === "venda" ? roundTo(builtArea * between(rand, 5200, 9800), 10000) : roundTo(builtArea * between(rand, 28, 45), 100);
    const styles = ["Casa térrea", "Casa duplex", "Casa em condomínio", "Casa contemporânea"];
    const style = pick(rand, styles);
    return {
      title: `${style} com ${bedrooms} quartos em ${loc.neighborhood}`,
      loc,
      features: { totalArea: landArea, builtArea, bedrooms, suites: between(rand, 1, bedrooms), bathrooms: bedrooms + between(rand, 0, 2), parkingSpaces: between(rand, 1, 4) },
      details: { landArea, iptu: roundTo(builtArea * between(rand, 3, 7), 10), floors: style === "Casa térrea" ? 1 : 2, condoFee: style === "Casa em condomínio" ? roundTo(between(rand, 450, 1400), 10) : undefined, acceptsFinancing: purpose === "venda" ? rand() > 0.2 : undefined },
      amenities: sample(rand, AMENITIES.house, 5),
      price,
      description: `${style} com ${builtArea} m² construídos em terreno de ${landArea} m², no bairro ${loc.neighborhood}. Ambientes amplos e bem iluminados, área externa para lazer e garagem coberta. Região tranquila, com fácil acesso a praias e serviços.`,
      imageGroup: "casa",
    };
  },
  terreno(rand) {
    const loc = pick(rand, [...LOCATIONS.residential, ...LOCATIONS.rural]);
    const totalArea = roundTo(between(rand, 300, 1500), 10);
    return {
      title: `Terreno de ${totalArea} m² em ${loc.neighborhood}`,
      loc,
      features: { totalArea },
      details: { landArea: totalArea, iptu: roundTo(totalArea * between(rand, 1, 3) * 0.5, 10), acceptsFinancing: rand() > 0.5 },
      amenities: sample(rand, AMENITIES.land, 3),
      price: roundTo(totalArea * between(rand, 350, 900), 5000),
      description: `Terreno com ${totalArea} m² em ${loc.neighborhood}, ${loc.city}. Boa topografia, documentação em dia e infraestrutura de água e luz na rua. Ótima oportunidade para construção residencial.`,
      imageGroup: "terreno",
    };
  },
  "imovel-comercial"(rand, purpose) {
    const loc = pick(rand, LOCATIONS.commercial);
    const builtArea = between(rand, 35, 420);
    const types = builtArea > 200 ? ["Loja ampla", "Andar corporativo"] : ["Sala comercial", "Conjunto comercial"];
    const type = pick(rand, types);
    return {
      title: `${type} com ${builtArea} m² — ${loc.neighborhood}, ${loc.city}`,
      loc,
      features: { totalArea: builtArea + between(rand, 0, 30), builtArea, bathrooms: between(rand, 1, 4), parkingSpaces: between(rand, 0, 6) },
      details: { privateArea: builtArea, condoFee: roundTo(builtArea * between(rand, 12, 25), 10), iptu: roundTo(builtArea * between(rand, 5, 10), 10), floor: between(rand, 0, 20), acceptsFinancing: purpose === "venda" ? true : undefined },
      amenities: sample(rand, AMENITIES.commercial, 4),
      price: purpose === "venda" ? roundTo(builtArea * between(rand, 7000, 12000), 5000) : roundTo(builtArea * between(rand, 45, 90), 100),
      description: `${type} com ${builtArea} m² em ${loc.neighborhood}. Localização de grande circulação, próxima a transporte público e serviços. Pronto para receber escritório, consultório ou operação comercial.`,
      imageGroup: "comercial",
    };
  },
  "sitio-chacara"(rand) {
    const loc = pick(rand, LOCATIONS.rural);
    const totalArea = roundTo(between(rand, 5000, 60000), 500);
    const builtArea = between(rand, 120, 380);
    const bedrooms = between(rand, 2, 5);
    const type = totalArea > 20000 ? "Sítio" : "Chácara";
    return {
      title: `${type} com ${(totalArea / 10000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ha em ${loc.neighborhood}`,
      loc,
      features: { totalArea, builtArea, bedrooms, suites: between(rand, 1, bedrooms), bathrooms: bedrooms + 1, parkingSpaces: between(rand, 2, 6) },
      details: { landArea: totalArea, iptu: roundTo(between(rand, 600, 3000), 10), floors: between(rand, 1, 2), acceptsFinancing: rand() > 0.5 },
      amenities: sample(rand, AMENITIES.rural, 5),
      price: roundTo(between(rand, 650, 2800) * 1000, 10000),
      description: `${type} com ${totalArea.toLocaleString("pt-BR")} m² em ${loc.neighborhood}, ${loc.city}. Casa principal com ${bedrooms} quartos, área verde preservada e clima de serra. Ideal para moradia ou lazer em família.`,
      imageGroup: "rural",
    };
  },
};

const DAY = 24 * 60 * 60 * 1000;

/**
 * Gera as definições de imóveis de demonstração.
 * @param {Date} now  referência para espalhar as datas de cadastro nos últimos 12 meses
 */
export function buildDemoProperties(now = new Date()) {
  const rand = createRandom(20260601);
  return PLAN.map(([categorySlug, purpose], index) => {
    const built = BUILDERS[categorySlug](rand, purpose);
    const { loc, imageGroup, ...data } = built;
    // Cadastros espalhados nos últimos ~350 dias (mais recentes primeiro).
    const createdAt = new Date(now.getTime() - Math.round(((PLAN.length - 1 - index) / (PLAN.length - 1)) * 350 * DAY) - between(rand, 0, 20) * 60 * 60 * 1000);
    return {
      seedKey: `demo-property-${String(index + 1).padStart(2, "0")}`,
      categorySlug,
      imageGroup,
      createdAt,
      data: {
        ...data,
        purpose,
        status: STATUS_OVERRIDES[index] || "disponivel",
        featured: FEATURED.has(index) && !STATUS_OVERRIDES[index],
        address: {
          zipCode: `${loc.zip}-${String(between(rand, 0, 999)).padStart(3, "0")}`,
          street: pick(rand, STREETS),
          number: String(between(rand, 10, 1800)),
          neighborhood: loc.neighborhood,
          city: loc.city,
          state: "RJ",
          showExactAddress: false,
        },
        additionalInfo: "Imóvel de demonstração — dados fictícios gerados para ambiente de desenvolvimento.",
      },
    };
  });
}
