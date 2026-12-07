// Campos aplicáveis por perfil de categoria.
// ESPELHO de backend/src/constants/categoryRules.js — altere os dois juntos.

const ALL_FEATURES = ["totalArea", "builtArea", "bedrooms", "suites", "bathrooms", "parkingSpaces"];

export const FIELD_PROFILES = {
  residencial: {
    label: "Residencial (casa)",
    features: ALL_FEATURES,
    details: ["landArea", "condoFee", "iptu", "floors", "furnished", "acceptsFinancing"],
    required: ["bedrooms", "bathrooms", "builtArea"],
  },
  apartamento: {
    label: "Apartamento / cobertura",
    features: ALL_FEATURES,
    details: ["privateArea", "condoArea", "condoFee", "iptu", "floors", "floor", "furnished", "acceptsFinancing"],
    required: ["bedrooms", "bathrooms", "privateArea"],
  },
  terreno: {
    label: "Terreno / lote",
    features: ["totalArea"],
    details: ["landArea", "condoFee", "iptu", "acceptsFinancing"],
    required: ["totalArea"],
  },
  comercial: {
    label: "Comercial",
    features: ["totalArea", "builtArea", "bathrooms", "parkingSpaces"],
    details: ["privateArea", "condoFee", "iptu", "floors", "floor", "furnished", "acceptsFinancing"],
    required: ["builtArea"],
  },
  rural: {
    label: "Rural (sítio / chácara)",
    features: ALL_FEATURES,
    details: ["landArea", "iptu", "floors", "furnished", "acceptsFinancing"],
    required: ["totalArea"],
  },
};

export const FIELD_PROFILE_OPTIONS = Object.entries(FIELD_PROFILES).map(([value, p]) => ({ value, label: p.label }));

// Metadados de exibição/edição de cada campo.
export const FIELD_META = {
  totalArea: { label: "Área total", unit: "m²", type: "area" },
  builtArea: { label: "Área construída", unit: "m²", type: "area" },
  bedrooms: { label: "Quartos", type: "count" },
  suites: { label: "Suítes", type: "count" },
  bathrooms: { label: "Banheiros", type: "count" },
  parkingSpaces: { label: "Vagas de garagem", type: "count" },
  landArea: { label: "Área do terreno", unit: "m²", type: "area" },
  privateArea: { label: "Área privativa", unit: "m²", type: "area" },
  condoArea: { label: "Área do condomínio", unit: "m²", type: "area" },
  condoFee: { label: "Condomínio", unit: "R$/mês", type: "money" },
  iptu: { label: "IPTU", unit: "R$/ano", type: "money" },
  floors: { label: "Andares / pavimentos", type: "count" },
  floor: { label: "Andar", type: "integer" },
  furnished: { label: "Mobiliado", type: "boolean" },
  acceptsFinancing: { label: "Aceita financiamento", type: "boolean" },
};
