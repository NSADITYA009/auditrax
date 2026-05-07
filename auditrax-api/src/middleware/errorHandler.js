// Global error handler. Express recognises this as an error handler because
// it has FOUR arguments (err, req, res, next). The `next` parameter must be
// present even though we don't call it, otherwise Express treats this as
// a regular middleware.
//
// Why we need this:
//   - Catches errors thrown anywhere in route handlers
//   - Returns consistent JSON error responses
//   - Hides stack traces in production (security: never leak internals)
//   - Logs errors server-side so you can debug

export function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';

  // Log everything server-side
  console.error(`[error] ${req.method} ${req.path} → ${status}: ${message}`);
  if (status >= 500) {
    console.error(err.stack);
  }

  res.status(status).json({
    error: {
      message,
      // Only expose stack traces in development
      ...(process.env.NODE_ENV === 'development' && status >= 500 && { stack: err.stack }),
    },
  });
}

// Handles requests to undefined routes — returns a clean 404 instead of HTML.
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: {
      message: `Route not found: ${req.method} ${req.path}`,
    },
  });
}
