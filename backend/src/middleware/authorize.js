import { AppError } from "../helpers/AppError.js";

// AUTORIZAÇÃO: exige que o usuário autenticado tenha um dos papéis
// informados. Deve ser usado sempre depois de `authenticate`.
export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.auth) throw AppError.unauthorized();
    if (!roles.includes(req.auth.role)) throw AppError.forbidden("Você não tem permissão para esta operação.");
    next();
  };
}
