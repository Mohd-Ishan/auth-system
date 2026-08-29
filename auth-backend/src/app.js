const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const xssClean = require('xss-clean');
const hpp = require('hpp');

const env = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const { globalLimiter } = require('./middlewares/rateLimiter.middleware');
const { errorHandler, notFoundHandler } = require('./middlewares/error.middleware');
const ApiResponse = require('./utils/ApiResponse');

const app = express();

// Trust the first proxy hop (needed for correct req.ip / secure cookies behind a load balancer)
app.set('trust proxy', 1);

// ---------------------------------------------------------------------------
// Security middleware
// ---------------------------------------------------------------------------
app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(hpp()); // protects against HTTP parameter pollution

// ---------------------------------------------------------------------------
// Body / cookie parsing
// ---------------------------------------------------------------------------
app.use(express.json({ limit: '10kb' })); // small limit to mitigate large-payload DoS
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(env.cookieSecret));

// Sanitize against NoSQL injection ($gt, $ne, etc. in request data)
app.use(mongoSanitize());

// Sanitize against XSS in request data
app.use(xssClean());

// Global rate limiter across the whole API
app.use('/api', globalLimiter);

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get('/health', (req, res) => {
  return new ApiResponse(200, 'Server is healthy', { uptime: process.uptime() }).send(res);
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use('/api/v1/auth', authRoutes);

// ---------------------------------------------------------------------------
// 404 + centralized error handling
// ---------------------------------------------------------------------------
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
