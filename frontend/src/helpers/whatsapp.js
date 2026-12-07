import { formatPrice } from "./formatters";

// Monta o link wa.me com mensagem pré-preenchida.
export function buildWhatsAppLink(phone, message = "") {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

// Mensagem automática com código e título do imóvel.
export function propertyWhatsAppMessage(property, url) {
  const lines = [
    `Olá! Tenho interesse no imóvel ${property.code} — ${property.title}`,
    property.price != null ? `Valor: ${formatPrice(property.price, property.purpose)}` : null,
    url ? `Link: ${url}` : null,
  ];
  return lines.filter(Boolean).join("\n");
}

export const GENERAL_WHATSAPP_MESSAGE = "Olá! Vim pelo site do Ricardo Tavares e gostaria de mais informações.";
