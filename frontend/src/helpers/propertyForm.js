import { FIELD_META, FIELD_PROFILES } from "./categoryFields";

const FEATURE_FIELDS = new Set(["totalArea", "builtArea", "bedrooms", "suites", "bathrooms", "parkingSpaces"]);

// Conversões entre o imóvel da API e o estado do formulário (strings),
// e do formulário para o payload aceito por POST/PUT /admin/properties.

export const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  purpose: "venda",
  price: "",
  status: "disponivel",
  featured: false,
  address: { zipCode: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "RJ", showExactAddress: false },
  features: {},
  details: {},
  amenities: [],
  additionalInfo: "",
};

const toInput = (value) => (value === null || value === undefined ? "" : typeof value === "boolean" ? String(value) : String(value));
const mapValues = (obj = {}) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, toInput(v)]));

export function toFormState(property) {
  return {
    ...EMPTY_FORM,
    title: property.title,
    description: property.description,
    category: property.category?._id || property.category || "",
    purpose: property.purpose,
    price: toInput(property.price),
    status: property.status,
    featured: Boolean(property.featured),
    address: { ...EMPTY_FORM.address, ...Object.fromEntries(Object.entries(property.address || {}).filter(([k]) => k !== "fullAddress").map(([k, v]) => [k, k === "showExactAddress" ? Boolean(v) : toInput(v)])) },
    features: mapValues(property.features),
    details: mapValues(property.details),
    amenities: property.amenities || [],
    additionalInfo: property.additionalInfo || "",
  };
}

// "1.250,50" ou "1250.5" → 1250.5 ; "" → null
export function parseNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const normalized = String(value).trim().replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : NaN;
}

function convertField(field, raw) {
  const type = FIELD_META[field].type;
  if (type === "boolean") return raw === "" ? null : raw === "true";
  return parseNumber(raw);
}

// Só envia campos aplicáveis ao perfil da categoria (os demais viram ausentes).
export function toPayload(form, profileKey) {
  const profile = FIELD_PROFILES[profileKey];
  const pick = (group, fields) =>
    Object.fromEntries(fields.map((f) => [f, convertField(f, form[group][f] ?? "")]).filter(([, v]) => v !== null));

  const { showExactAddress, ...address } = form.address;
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    category: form.category,
    purpose: form.purpose,
    price: parseNumber(form.price),
    status: form.status,
    featured: form.featured,
    address: { ...Object.fromEntries(Object.entries(address).map(([k, v]) => [k, v.trim()])), showExactAddress },
    features: profile ? pick("features", profile.features) : {},
    details: profile ? pick("details", profile.details) : {},
    amenities: form.amenities,
    additionalInfo: form.additionalInfo.trim(),
  };
}

// Validação local rápida (o backend valida tudo novamente).
export function validateForm(form, profileKey) {
  const errors = {};
  if (form.title.trim().length < 5) errors.title = "Informe um título com pelo menos 5 caracteres.";
  if (form.description.trim().length < 20) errors.description = "Descreva o imóvel com pelo menos 20 caracteres.";
  if (!form.category) errors.category = "Selecione a categoria.";
  const price = parseNumber(form.price);
  if (!price || Number.isNaN(price) || price <= 0) errors.price = "Informe um preço válido.";
  if (!form.address.neighborhood.trim()) errors["address.neighborhood"] = "Informe o bairro.";
  if (!form.address.city.trim()) errors["address.city"] = "Informe a cidade.";
  if (form.address.state.trim().length !== 2) errors["address.state"] = "Use a sigla (ex.: RJ).";

  const profile = FIELD_PROFILES[profileKey];
  for (const field of profile?.required || []) {
    const group = FEATURE_FIELDS.has(field) ? "features" : "details";
    if ((form[group][field] ?? "") === "") errors[`${group}.${field}`] = `${FIELD_META[field].label} é obrigatório para esta categoria.`;
  }
  for (const group of ["features", "details"]) {
    for (const [field, raw] of Object.entries(form[group])) {
      if (raw !== "" && FIELD_META[field]?.type !== "boolean" && Number.isNaN(parseNumber(raw))) errors[`${group}.${field}`] = "Número inválido.";
    }
  }
  return errors;
}
