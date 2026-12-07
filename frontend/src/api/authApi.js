import { http, unwrap } from "./httpClient";

export const authApi = {
  // Valida a sessão no backend e retorna o perfil do usuário do painel.
  me: () => http.get("/auth/me").then(unwrap),
};
