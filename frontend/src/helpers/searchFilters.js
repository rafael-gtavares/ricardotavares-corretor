// Conversão entre filtros de busca e query string da URL.
// A URL é a fonte da verdade da busca: links compartilháveis e botão voltar funcionam.

export const FILTER_KEYS = [
  "purpose",
  "category",
  "city",
  "neighborhood",
  "minPrice",
  "maxPrice",
  "bedrooms",
  "bathrooms",
  "parkingSpaces",
  "minArea",
  "maxArea",
  "q",
  "sort",
  "page",
];

export function filtersFromSearchParams(searchParams) {
  const filters = {};
  for (const key of FILTER_KEYS) {
    const value = searchParams.get(key);
    if (value !== null && value !== "") filters[key] = value;
  }
  return filters;
}

// Remove chaves vazias e mantém a ordem estável.
export function cleanFilters(filters) {
  return Object.fromEntries(
    FILTER_KEYS.filter((key) => filters[key] !== undefined && filters[key] !== null && filters[key] !== "").map((key) => [
      key,
      String(filters[key]),
    ])
  );
}

// Atualiza filtros; qualquer mudança que não seja de página volta para a página 1.
export function applyFilterChange(current, changes) {
  const next = { ...current, ...changes };
  if (!("page" in changes)) delete next.page;
  return cleanFilters(next);
}

export function countActiveFilters(filters) {
  return FILTER_KEYS.filter((k) => !["sort", "page", "purpose"].includes(k) && filters[k]).length;
}
