import axios from "axios";

// Instância única de HTTP. Todas as chamadas ao backend passam por aqui.
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 30_000,
});

// O Firebase só é carregado no painel. O AuthProvider registra aqui as funções
// de sessão, mantendo o SDK fora do bundle do site público.
let session = { getToken: async () => null, onUnauthorized: async () => {} };
export function registerAuthSession(handlers) {
  session = handlers;
  return () => {
    session = { getToken: async () => null, onUnauthorized: async () => {} };
  };
}

// Envia o Firebase ID Token (renovado automaticamente pelo SDK) quando há sessão.
http.interceptors.request.use(async (config) => {
  const token = await session.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Normaliza erros: Error com message em português, status e detalhes por campo.
http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const body = error.response?.data;
    const message =
      body?.error?.message ||
      (error.code === "ECONNABORTED" ? "O servidor demorou para responder." : null) ||
      (!error.response ? "Não foi possível conectar ao servidor." : "Erro na requisição.");

    // Sessão inválida/expirada em rota protegida: encerra a sessão local.
    if (status === 401 && error.config?.headers?.Authorization) await session.onUnauthorized();

    if (axios.isCancel(error)) return Promise.reject(error);
    return Promise.reject(Object.assign(new Error(message), { status, details: body?.error?.details || [] }));
  }
);

// Respostas no formato { success, data, meta }.
export const unwrap = (response) => response.data.data;
export const unwrapPage = (response) => ({ items: response.data.data, meta: response.data.meta });
