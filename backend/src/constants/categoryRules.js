// Regras de campos por perfil de categoria.
// Cada Category aponta para um `fieldProfile`; assim novas categorias podem ser
// criadas pelo painel reaproveitando um perfil existente, sem alterar código.
// ATENÇÃO: espelhado em frontend/src/helpers/categoryFields.js — altere os dois.

export const FEATURE_FIELDS = ["totalArea", "builtArea", "bedrooms", "suites", "bathrooms", "parkingSpaces"];
export const DETAIL_FIELDS = [
  "landArea",
  "privateArea",
  "condoArea",
  "condoFee",
  "iptu",
  "floors",
  "floor",
  "furnished",
  "acceptsFinancing",
];

export const FIELD_LABELS = {
  totalArea: "Área total",
  builtArea: "Área construída",
  bedrooms: "Quartos",
  suites: "Suítes",
  bathrooms: "Banheiros",
  parkingSpaces: "Vagas de garagem",
  landArea: "Área do terreno",
  privateArea: "Área privativa",
  condoArea: "Área do condomínio",
  condoFee: "Valor do condomínio",
  iptu: "Valor do IPTU",
  floors: "Quantidade de andares",
  floor: "Andar",
  furnished: "Mobiliado",
  acceptsFinancing: "Aceita financiamento",
};

export const FIELD_PROFILES = Object.freeze({
  residencial: {
    label: "Residencial (casa)",
    features: FEATURE_FIELDS,
    details: ["landArea", "condoFee", "iptu", "floors", "furnished", "acceptsFinancing"],
    required: ["bedrooms", "bathrooms", "builtArea"],
  },
  apartamento: {
    label: "Apartamento / cobertura",
    features: FEATURE_FIELDS,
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
    features: FEATURE_FIELDS,
    details: ["landArea", "iptu", "floors", "furnished", "acceptsFinancing"],
    required: ["totalArea"],
  },
});

export const FIELD_PROFILE_VALUES = Object.keys(FIELD_PROFILES);

const isFilled = (value) => value !== undefined && value !== null && value !== "";

// Verifica features/details de um imóvel contra o perfil da categoria.
// Retorna uma lista de { field, message } (vazia quando válido).
export function validateCategoryFields(profileKey, { features = {}, details = {} } = {}) {
  const profile = FIELD_PROFILES[profileKey];
  if (!profile) return [{ field: "category", message: "Categoria com perfil de campos desconhecido." }];

  const errors = [];
  for (const [field, value] of Object.entries(features || {})) {
    if (isFilled(value) && !profile.features.includes(field)) {
      errors.push({ field: `features.${field}`, message: `${FIELD_LABELS[field]} não se aplica a esta categoria.` });
    }
  }
  for (const [field, value] of Object.entries(details || {})) {
    if (isFilled(value) && !profile.details.includes(field)) {
      errors.push({ field: `details.${field}`, message: `${FIELD_LABELS[field]} não se aplica a esta categoria.` });
    }
  }
  for (const field of profile.required) {
    const group = FEATURE_FIELDS.includes(field) ? "features" : "details";
    const source = group === "features" ? features : details;
    if (!isFilled(source?.[field])) {
      errors.push({ field: `${group}.${field}`, message: `${FIELD_LABELS[field]} é obrigatório para esta categoria.` });
    }
  }
  return errors;
}
