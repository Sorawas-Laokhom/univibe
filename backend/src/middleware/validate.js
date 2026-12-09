export const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (source === 'body') {
    req.body = result.data;
  } else {
    req.validated = { ...req.validated, [source]: result.data };
  }
  next();
};