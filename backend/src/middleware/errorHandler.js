import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../helpers/AppError.js";
import { sendError } from "../helpers/response.js";
import { isProduction } from "../config/env.js";

// Converte as falhas da aplicação em respostas no formato padrão.
// Erros não previstos viram 500 e são registrados no log.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return sendError(res, err.status, err.message, err.details);
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }));
    return sendError(res, 400, "Dados inválidos.", details);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return sendError(res, 400, "Dados inválidos.", details);
  }

  if (err instanceof mongoose.Error.CastError) {
    return sendError(res, 400, "Identificador inválido.");
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return sendError(res, 409, field ? `Já existe um registro com este valor de "${field}".` : "Registro duplicado.");
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Arquivo maior que o limite permitido."
        : err.code === "LIMIT_FILE_COUNT"
          ? "Quantidade de arquivos acima do permitido."
          : "Falha no envio do arquivo.";
    return sendError(res, err.code === "LIMIT_FILE_SIZE" ? 413 : 400, message);
  }

  if (err?.type === "entity.too.large") return sendError(res, 413, "Requisição grande demais.");
  if (err?.type === "entity.parse.failed") return sendError(res, 400, "JSON inválido.");

  // Erros HTTP de bibliotecas (ex.: express.static → 404 de arquivo inexistente).
  const status = err?.status || err?.statusCode;
  if (status >= 400 && status < 500) {
    return sendError(res, status, status === 404 ? "Arquivo não encontrado." : "Requisição inválida.");
  }

  console.error("[erro]", err);
  return sendError(res, 500, isProduction ? "Erro interno do servidor." : err?.message || "Erro interno do servidor.");
}
