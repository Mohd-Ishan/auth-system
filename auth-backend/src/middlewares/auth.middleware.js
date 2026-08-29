const { verifyAccessToken } = require('../services/token.service');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Protects a route: requires a valid, non-expired access token in the
 * Authorization header ("Bearer <token>"). Attaches the authenticated
 * user document to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    throw ApiError.unauthorized('You are not logged in. Please provide an access token.');
  }

  const decoded = verifyAccessToken(token);

  if (decoded.type !== 'access') {
    throw ApiError.unauthorized('Invalid token type');
  }

  const user = await User.findById(decoded.sub).select('+passwordChangedAt');

  if (!user || !user.isActive) {
    throw ApiError.unauthorized('The user belonging to this token no longer exists or is disabled');
  }

  if (user.changedPasswordAfter(decoded.iat)) {
    throw ApiError.unauthorized('Password was recently changed. Please log in again.');
  }

  req.user = user;
  next();
});

/**
 * Restricts a route to specific roles. Use after `protect`.
 * Example: router.delete('/users/:id', protect, restrictTo('admin'), ...)
 */
const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to perform this action'));
  }
  return next();
};

module.exports = { protect, restrictTo };
