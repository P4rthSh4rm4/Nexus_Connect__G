// backend/src/middleware/error.middleware.js
// Centralized error handler

function errorMiddleware(err, req, res, next) {
  console.error("Error:", err.message);

  // If response already started, delegate to Express
  if (res.headersSent) {
    return next(err);
  }

  const status = err.statusCode || err.status || 500;

  res.status(status).json({
    message:
      err.message || "Something went wrong on the server.",
    // Only include stack in development
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

module.exports = errorMiddleware;
