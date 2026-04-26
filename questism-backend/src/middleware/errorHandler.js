/**
 * Global Express error handler (4-arg middleware).
 * Returns consistent JSON error shapes.
 */
export default function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV !== 'production') {
    console.error('[Error]', err);
  }

  res.status(statusCode).json({
    error: true,
    message:
      statusCode === 500 && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
    statusCode,
  });
}
