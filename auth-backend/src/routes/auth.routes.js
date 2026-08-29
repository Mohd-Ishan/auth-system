const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const { protect } = require('../middlewares/auth.middleware');
const { authLimiter } = require('../middlewares/rateLimiter.middleware');
const {
  registerValidator,
  loginValidator,
  googleAuthValidator,
  verifyEmailParamValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  refreshTokenValidator,
} = require('../validators/auth.validator');

const router = express.Router();

// ---------------------------------------------------------------------------
// Public routes
// ---------------------------------------------------------------------------
router.post('/register', authLimiter, registerValidator, validate, authController.register);
router.post('/login', authLimiter, loginValidator, validate, authController.login);
router.post('/google', authLimiter, googleAuthValidator, validate, authController.googleAuth);

router.get(
  '/verify-email/:token',
  verifyEmailParamValidator,
  validate,
  authController.verifyEmail
);

router.post(
  '/forgot-password',
  authLimiter,
  forgotPasswordValidator,
  validate,
  authController.forgotPassword
);

router.post(
  '/reset-password/:token',
  authLimiter,
  resetPasswordValidator,
  validate,
  authController.resetPassword
);

router.post(
  '/refresh-token',
  refreshTokenValidator,
  validate,
  authController.refreshAccessToken
);

// ---------------------------------------------------------------------------
// Protected routes (require a valid access token)
// ---------------------------------------------------------------------------
router.post('/logout', protect, authController.logout);
router.post('/logout-all', protect, authController.logoutAll);
router.get('/me', protect, authController.getMe);

module.exports = router;
