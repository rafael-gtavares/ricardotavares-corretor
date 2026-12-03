// Escapa caracteres especiais para uso seguro de texto do usuário em RegExp.
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
