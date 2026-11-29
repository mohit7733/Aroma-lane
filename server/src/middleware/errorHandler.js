export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  if (err.name === 'ZodError') {
    return res.status(400).json({ error: err.errors?.[0]?.message || 'Validation failed' });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: `Duplicate ${field}` });
  }
  res.status(status).json({ error: err.message || 'Server error' });
}
