// Formato padrão das respostas da API:
//   sucesso → { success: true, data, meta? }
//   erro    → { success: false, error: { message, details? } }  (ver errorHandler)

export function ok(res, data, meta) {
  const body = { success: true, data };
  if (meta) body.meta = meta;
  return res.status(200).json(body);
}

export function created(res, data) {
  return res.status(201).json({ success: true, data });
}

export function noContent(res) {
  return res.status(204).end();
}

export function sendError(res, status, message, details) {
  const error = { message };
  if (details) error.details = details;
  return res.status(status).json({ success: false, error });
}
