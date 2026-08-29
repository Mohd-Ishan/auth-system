const env = require('../config/env');
const ApiError = require('../utils/ApiError');

/**
 * Converts known error types (Mongoose, JWT, etc.) into ApiError instances
 * so the final handler always deals with a consistent shape.
 */
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return ApiError.conflict(`${field} already exists`, [
      { field, message: `${field} already exists` },
    ]);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return ApiError.badRequest('Validation failed', errors);
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    return ApiError.badRequest(`Invalid value for field "${err.path}"`);
  }

  // JWT errors (in case they escape the token service)
  if (err.name === 'JsonWebTokenError') {
    return ApiError.unauthorized('Invalid token');
  }
  if (err.name === 'TokenExpiredError') {
    return ApiError.unauthorized('Token expired');
  }

  return new ApiError(500, err.message || 'Internal server error');
}

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const normalized = normalizeError(err);

  if (env.nodeEnv !== 'production') {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }

  const response = {
    success: false,
    message: normalized.message,
    errors: normalized.errors || [],
  };

  if (env.nodeEnv !== 'production' && normalized.statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(normalized.statusCode || 500).json(response);
};

const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

module.exports = { errorHandler, notFoundHandler };
