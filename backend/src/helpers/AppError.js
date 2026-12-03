// Erro de aplicação com status HTTP. Lançado pelos services e convertido
// em resposta pelo errorHandler.
export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "AppError";
    this.status = status;
    if (details) this.details = details;
  }

  static badRequest(message = "Requisição inválida.", details) {
    return new AppError(400, message, details);
  }
  static unauthorized(message = "Autenticação necessária.") {
    return new AppError(401, message);
  }
  static forbidden(message = "Acesso negado.") {
    return new AppError(403, message);
  }
  static notFound(message = "Registro não encontrado.") {
    return new AppError(404, message);
  }
  static conflict(message = "Conflito com um registro existente.") {
    return new AppError(409, message);
  }
  static unavailable(message = "Serviço indisponível.") {
    return new AppError(503, message);
  }
}
