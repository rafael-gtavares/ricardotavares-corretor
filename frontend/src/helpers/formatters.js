const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
const dateTime = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export const formatCurrency = (value) => (value == null ? "—" : brl.format(value));

// Preço com sufixo "/mês" para aluguel.
export function formatPrice(price, purpose) {
  if (price == null) return "Consulte";
  return purpose === "aluguel" ? `${brl.format(price)}/mês` : brl.format(price);
}

export const formatNumber = (value) => (value == null ? "—" : number.format(value));

export function formatArea(value) {
  if (value == null) return null;
  // Áreas rurais grandes ficam mais legíveis em hectares.
  if (value >= 10000) return `${number.format(value / 10000)} ha`;
  return `${number.format(value)} m²`;
}

export const formatDate = (value) => (value ? date.format(new Date(value)) : "—");
export const formatDateTime = (value) => (value ? dateTime.format(new Date(value)) : "—");

export function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

// "2026-03" → "mar/26"
export function formatMonthKey(key) {
  const [year, month] = key.split("-").map(Number);
  const label = new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(new Date(year, month - 1, 1));
  return `${label.replace(".", "")}/${String(year).slice(2)}`;
}
