// Enums do domínio de imóveis. Valores em português (padrão do projeto).
// ATENÇÃO: espelhados em frontend/src/helpers/propertyLabels.js — altere os dois.

export const PURPOSES = Object.freeze({ VENDA: "venda", ALUGUEL: "aluguel" });
export const PURPOSE_VALUES = Object.values(PURPOSES);

export const STATUSES = Object.freeze({
  DISPONIVEL: "disponivel",
  RESERVADO: "reservado",
  VENDIDO: "vendido",
  ALUGADO: "alugado",
});
export const STATUS_VALUES = Object.values(STATUSES);

// Status exibidos nas pesquisas públicas padrão. Vendidos/alugados saem da busca,
// mas a página de detalhe continua acessível (links compartilhados).
export const PUBLIC_SEARCH_STATUSES = [STATUSES.DISPONIVEL, STATUSES.RESERVADO];

export const LEAD_STATUSES = Object.freeze({ NOVO: "novo", EM_CONTATO: "em_contato", CONCLUIDO: "concluido" });
export const LEAD_STATUS_VALUES = Object.values(LEAD_STATUSES);

export const LEAD_SOURCES = Object.freeze({ DETALHE: "detalhe", CONTATO: "contato" });
export const LEAD_SOURCE_VALUES = Object.values(LEAD_SOURCES);

export const SORT_OPTIONS = Object.freeze({
  RECENT: "recent",
  PRICE_ASC: "price_asc",
  PRICE_DESC: "price_desc",
});
export const SORT_VALUES = Object.values(SORT_OPTIONS);

export const MAX_IMAGES_PER_PROPERTY = 30;
