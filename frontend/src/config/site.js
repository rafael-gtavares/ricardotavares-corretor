// Dados comerciais centralizados, lidos do .env do frontend.
// Para alterar telefone, e-mail, CRECI etc., edite frontend/.env — não o código.
const env = import.meta.env;
const clean = (value) => (value || "").trim();

export const site = Object.freeze({
  brokerName: clean(env.VITE_BROKER_NAME) || "Ricardo Tavares",
  get name() {
    return this.brokerName;
  },
  url: clean(env.VITE_SITE_URL).replace(/\/+$/, "") || window.location.origin,
  phone: clean(env.VITE_CONTACT_PHONE),
  whatsapp: clean(env.VITE_CONTACT_WHATSAPP).replace(/\D/g, ""),
  email: clean(env.VITE_CONTACT_EMAIL),
  creci: clean(env.VITE_CRECI),
  instagram: clean(env.VITE_INSTAGRAM_URL),
  serviceArea: clean(env.VITE_SERVICE_AREA),
  // "true" = projeto em desenvolvimento: o rodapé avisa que os dados são fictícios.
  demoMode: clean(env.VITE_DEMO_MODE).toLowerCase() === "true",
  // Crédito do desenvolvedor no rodapé. Sem URL, o link fica inativo ("#").
  developer: {
    name: "Rafael Tavares",
    url: clean(env.VITE_DEVELOPER_URL),
  },
});
