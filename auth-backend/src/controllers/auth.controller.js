const crypto = require('crypto');
const User = require('../models/User');
const userService = require('../services/user.service');
const tokenService = require('../services/token.service');
const emailService = require('../services/email.service');
const { generateSecureToken, hashToken } = require('../utils/crypto');
const { verifyGoogleIdToken } = require('../config/google');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');

const REFRESH_COOKIE_NAME = 'refreshToken';

const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: 'strict',
  path: '/api/v1/auth', // scoped to auth routes only
  maxAge: env.jwt.refreshExpiresInMs,
});

const getRequestMeta = (req) => ({
  userAgent: req.headers['user-agent'] || '',
  ip: req.ip,
});

/**
 * Removes expired refresh tokens from a user's refreshTokens array (housekeeping).
 */
const pruneExpiredTokens = (user) => {
  const now = Date.now();
  user.refreshTokens = user.refreshTokens.filter((t) => t.expiresAt.getTime() > now);
};

// ---------------------------------------------------------------------------
// 1. Register
// ---------------------------------------------------------------------------
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await userService.findByEmail(email);
  if (existing) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const rawVerificationToken = generateSecureToken();

  const user = await User.create({
    name,
    email,
    password,
    provider: 'local',
    emailVerified: false,
    verificationToken: hashToken(rawVerificationToken),
    verificationTokenExpire: new Date(Date.now() + env.tokens.emailVerificationExpiresInMs),
  });

  try {
    await emailService.sendVerificationEmail(user, rawVerificationToken);
  } catch (err) {
    // Roll back the account if we can't deliver the verification email,
    // so the user isn't stuck with an unverifiable, unusable account.
    await User.findByIdAndDelete(user._id);
    throw ApiError.internal('Failed to send verification email. Please try registering again.');
  }

  return new ApiResponse(201, 'Registration successful. Please check your email to verify your account.', {
    user: user.toSafeObject(),
  }).send(res);
});

// ---------------------------------------------------------------------------
// 2. Login
// ---------------------------------------------------------------------------
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await userService.findByEmail(email, true);

  if (!user || user.provider !== 'local' || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('This account has been disabled');
  }

  if (!user.emailVerified) {
    throw ApiError.forbidden('Please verify your email address before logging in');
  }

  const { accessToken, refreshToken, refreshTokenRecord } = tokenService.issueTokenPair(
    user._id,
    getRequestMeta(req)
  );

  pruneExpiredTokens(user);
  user.refreshTokens.push(refreshTokenRecord);
  await user.save({ validateBeforeSave: false });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());

  return new ApiResponse(200, 'Login successful', {
    user: user.toSafeObject(),
    accessToken,
    refreshToken,
  }).send(res);
});

// ---------------------------------------------------------------------------
// 3. Google OAuth (frontend sends Google ID token; verified server-side)
// ---------------------------------------------------------------------------
const googleAuth = asyncHandler(async (req, res) => {
  const { idToken } = req.body;

  let payload;
  try {
    payload = await verifyGoogleIdToken(idToken);
  } catch (err) {
    throw ApiError.unauthorized('Invalid Google token');
  }

  if (!payload || !payload.email) {
    throw ApiError.unauthorized('Google account has no accessible email');
  }

  let user = await userService.findByEmail(payload.email, true);

  if (user) {
    // Existing account: link Google identity if not already linked.
    if (!user.googleId) {
      user.googleId = payload.sub;
      user.provider = user.provider === 'local' ? user.provider : 'google';
      user.avatar = user.avatar || payload.picture || null;
      user.emailVerified = true;
      await user.save({ validateBeforeSave: false });
    }
  } else {
    user = await User.create({
      name: payload.name || payload.email.split('@')[0],
      email: payload.email,
      googleId: payload.sub,
      provider: 'google',
      avatar: payload.picture || null,
      emailVerified: true,
    });

    emailService.sendWelcomeEmail(user).catch(() => {
      /* non-fatal: welcome email failures should not block sign-up */
    });
  }

  const { accessToken, refreshToken, refreshTokenRecord } = tokenService.issueTokenPair(
    user._id,
    getRequestMeta(req)
  );

  pruneExpiredTokens(user);
  user.refreshTokens.push(refreshTokenRecord);
  await user.save({ validateBeforeSave: false });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());

  return new ApiResponse(200, 'Google authentication successful', {
    user: user.toSafeObject(),
    accessToken,
    refreshToken,
  }).send(res);
});

// ---------------------------------------------------------------------------
// 4. Email Verification
// ---------------------------------------------------------------------------
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpire: { $gt: new Date() },
  }).select('+verificationToken +verificationTokenExpire');

  if (!user) {
    throw ApiError.badRequest('Verification link is invalid or has expired');
  }

  user.emailVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpire = undefined;
  await user.save({ validateBeforeSave: false });

  emailService.sendWelcomeEmail(user).catch(() => {
    /* non-fatal */
  });

  return new ApiResponse(200, 'Email verified successfully. You can now log in.', {
    user: user.toSafeObject(),
  }).send(res);
});

// ---------------------------------------------------------------------------
// 5. Forgot Password
// ---------------------------------------------------------------------------
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await userService.findByEmail(email);

  // Always return a generic success message — never reveal whether an email exists.
  const genericResponse = new ApiResponse(
    200,
    'If an account with that email exists, a password reset link has been sent.',
    {}
  );

  if (!user || user.provider !== 'local') {
    return genericResponse.send(res);
  }

  const rawResetToken = generateSecureToken();
  user.passwordResetToken = hashToken(rawResetToken);
  user.passwordResetExpire = new Date(Date.now() + env.tokens.passwordResetExpiresInMs);
  await user.save({ validateBeforeSave: false });

  try {
    await emailService.sendPasswordResetEmail(user, rawResetToken);
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw ApiError.internal('Failed to send password reset email. Please try again later.');
  }

  return genericResponse.send(res);
});

// ---------------------------------------------------------------------------
// 6. Reset Password
// ---------------------------------------------------------------------------
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const hashedToken = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpire: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpire +refreshTokens');

  if (!user) {
    throw ApiError.badRequest('Password reset link is invalid or has expired');
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpire = undefined;
  // Invalidate all existing sessions for security after a password reset.
  user.refreshTokens = [];
  await user.save();

  return new ApiResponse(200, 'Password reset successful. Please log in with your new password.', {}).send(
    res
  );
});

// ---------------------------------------------------------------------------
// 7. Refresh Token (with rotation)
// ---------------------------------------------------------------------------
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;

  if (!incomingToken) {
    throw ApiError.unauthorized('No refresh token provided');
  }

  const decoded = tokenService.verifyRefreshToken(incomingToken);

  if (decoded.type !== 'refresh') {
    throw ApiError.unauthorized('Invalid token type');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokens');
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User no longer exists or is disabled');
  }

  const incomingHash = hashToken(incomingToken);
  const matchIndex = user.refreshTokens.findIndex((t) => t.tokenHash === incomingHash);

  if (matchIndex === -1) {
    // Token reuse detection: a refresh token was presented that we don't have
    // on record (already rotated/revoked, or never issued). Treat as a
    // potential theft/replay and revoke every session for this user.
    user.refreshTokens = [];
    await user.save({ validateBeforeSave: false });
    throw ApiError.unauthorized('Refresh token reuse detected. All sessions have been revoked. Please log in again.');
  }

  // Remove the used refresh token (rotation) before issuing a new one.
  user.refreshTokens.splice(matchIndex, 1);
  pruneExpiredTokens(user);

  const { accessToken, refreshToken, refreshTokenRecord } = tokenService.issueTokenPair(
    user._id,
    getRequestMeta(req)
  );
  user.refreshTokens.push(refreshTokenRecord);
  await user.save({ validateBeforeSave: false });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions());

  return new ApiResponse(200, 'Token refreshed successfully', {
    accessToken,
    refreshToken,
  }).send(res);
});

// ---------------------------------------------------------------------------
// 8. Logout (current device)
// ---------------------------------------------------------------------------
const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;

  if (incomingToken) {
    const incomingHash = hashToken(incomingToken);
    const user = await User.findById(req.user._id).select('+refreshTokens');
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== incomingHash);
      await user.save({ validateBeforeSave: false });
    }
  }

  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/v1/auth' });

  return new ApiResponse(200, 'Logged out successfully', {}).send(res);
});

// ---------------------------------------------------------------------------
// 9. Logout from all devices
// ---------------------------------------------------------------------------
const logoutAll = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+refreshTokens');
  user.refreshTokens = [];
  await user.save({ validateBeforeSave: false });

  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/v1/auth' });

  return new ApiResponse(200, 'Logged out from all devices successfully', {}).send(res);
});

// ---------------------------------------------------------------------------
// 10. Current User
// ---------------------------------------------------------------------------
const getMe = asyncHandler(async (req, res) => {
  return new ApiResponse(200, 'Current user fetched successfully', {
    user: req.user.toSafeObject(),
  }).send(res);
});

module.exports = {
  register,
  login,
  googleAuth,
  verifyEmail,
  forgotPassword,
  resetPassword,
  refreshAccessToken,
  logout,
  logoutAll,
  getMe,
};
