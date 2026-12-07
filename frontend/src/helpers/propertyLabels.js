// Rótulos e enums do domínio. ESPELHO de backend/src/constants/propertyEnums.js.

export const PURPOSE_LABELS = { venda: "Venda", aluguel: "Aluguel" };
export const PURPOSE_OPTIONS = [
  { value: "venda", label: "Comprar" },
  { value: "aluguel", label: "Alugar" },
];

export const STATUS_LABELS = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
  alugado: "Alugado",
};
export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));
// Tom visual de cada status (ver components/ui/Badge).
export const STATUS_TONES = { disponivel: "success", reservado: "warning", vendido: "neutral", alugado: "neutral" };

export const LEAD_STATUS_LABELS = { novo: "Novo", em_contato: "Em contato", concluido: "Concluído" };
export const LEAD_STATUS_TONES = { novo: "brand", em_contato: "warning", concluido: "neutral" };
export const LEAD_SOURCE_LABELS = { detalhe: "Página do imóvel", contato: "Página de contato" };

export const SORT_OPTIONS = [
  { value: "recent", label: "Mais recentes" },
  { value: "price_asc", label: "Menor preço" },
  { value: "price_desc", label: "Maior preço" },
];

export const isClosedStatus = (status) => status === "vendido" || status === "alugado";
