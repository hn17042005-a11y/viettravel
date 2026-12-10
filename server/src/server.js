const app = require('./app');
const envConfig = require('./config/env.config');
const { db } = require('./config/db');
const logger = require('./utils/logger');
const securitySettings = require('./services/securitySettings.service');

let server;

const start = async () => {
  await securitySettings.init();

  server = app.listen(envConfig.port, () => {
    logger.info(`================================================================`);
    logger.info(`🚀 VietTravel Enterprise Security Backend API running on port ${envConfig.port}`);
    logger.info(`🌐 Environment: ${envConfig.nodeEnv}`);
    logger.info(`🛡️  Security Mode: ${securitySettings.getMode().toUpperCase()} (đổi tại trang Admin > Bảo mật hệ thống)`);
    logger.info(`================================================================`);
  });
};

start().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});

// Graceful Shutdown Handling (Enterprise standard)
const handleGracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Shutting down HTTP server gracefully...`);
  if (!server) process.exit(0);
  server.close(() => {
    logger.info('HTTP server closed.');
    db.close((err) => {
      if (err) {
        logger.error('Error closing SQLite database', err);
        process.exit(1);
      }
      logger.info('Database connection closed safely.');
      process.exit(0);
    });
  });
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
