const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

process.on('uncaughtException', (err) => {
  // eslint-disable-next-line no-console
  console.error('[fatal] Uncaught Exception:', err);
  process.exit(1);
});

let server;

(async () => {
  await connectDB();

  server = app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] Running in ${env.nodeEnv} mode on port ${env.port}`);
  });
})();

process.on('unhandledRejection', (err) => {
  // eslint-disable-next-line no-console
  console.error('[fatal] Unhandled Rejection:', err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

const shutdown = (signal) => {
  // eslint-disable-next-line no-console
  console.log(`[server] ${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(() => {
      // eslint-disable-next-line no-console
      console.log('[server] Closed remaining connections.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));


