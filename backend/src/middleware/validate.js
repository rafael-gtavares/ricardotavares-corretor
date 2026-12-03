// Valida body/query/params com schemas zod.
//  - req.body recebe o body já validado e normalizado (campos extras removidos);
//  - a query validada fica em req.validatedQuery (no Express 5 req.query é somente leitura);
//  - os params validados ficam em req.validatedParams.
// Falhas lançam ZodError, convertido em 400 pelo errorHandler.
export function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    if (params) req.validatedParams = params.parse(req.params);
    if (query) req.validatedQuery = query.parse(req.query);
    if (body) req.body = body.parse(req.body ?? {});
    next();
  };
}
