const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { hashToken } = require('../utils/crypto');
const ApiError = require('../utils/ApiError');

/**
 * Signs a short-lived access token carrying the user id.
 */
function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'access' }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });
}

/**
 * Signs a long-lived refresh token. A random jti (token id) is embedded so that
 * each issued refresh token is unique even if issued in the same second for the
 * same user — this lets us store/revoke individual sessions.
 */
function signRefreshToken(userId, jti) {
  return jwt.sign({ sub: String(userId), type: 'refresh', jti }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });
}

function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.jwt.accessSecret);
  } catch (err) {
    throw ApiError.unauthorized(
      err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token'
    );
  }
}

function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, env.jwt.refreshSecret);
  } catch (err) {
    throw ApiError.unauthorized(
      err.name === 'TokenExpiredError' ? 'Refresh token expired' : 'Invalid refresh token'
    );
  }
}

/**
 * Issues a brand new access + refresh token pair for a user, and returns the
 * refresh token DB record that should be pushed onto user.refreshTokens.
 */
function issueTokenPair(userId, meta = {}) {
  const jti = require('crypto').randomUUID();
  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId, jti);

  const refreshTokenRecord = {
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + env.jwt.refreshExpiresInMs),
    userAgent: meta.userAgent || '',
    ip: meta.ip || '',
  };

  return { accessToken, refreshToken, refreshTokenRecord };
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  issueTokenPair,
};
