// Papéis de acesso. O papel do usuário é a custom claim "role" do Firebase
// (fonte da verdade), atribuída por `npm run seed:admin`.
export const ROLES = Object.freeze({
  ADMIN: "admin",
  // Reservado para corretores com acesso restrito no futuro.
  CORRETOR: "corretor",
});

export const ALL_ROLES = Object.values(ROLES);

// Papéis com acesso ao painel administrativo hoje.
export const PANEL_ROLES = [ROLES.ADMIN];
