const ApiResponse = require('../utils/ApiResponse');
const STATUS_CODES = require('../constants/statusCodes.constant');
const logger = require('../utils/logger');

// Global Centralized Error Handling Middleware
// [OWASP #6: Security Misconfiguration Demo]
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || STATUS_CODES.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Lỗi hệ thống nội bộ';

  logger.error(`${req.method} ${req.originalUrl} - ${message}`, err.stack);

  if (req.isSecureMode) {
    // SECURE MODE: Do not leak stack traces or internal infrastructure in production
    return ApiResponse.error(res, message, statusCode, err.errors || null);
  } else {
    // VULNERABLE MODE (OWASP #6 Leakage): Return full stack trace, directory paths, and runtime metadata
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      stack: err.stack,
      system_info: {
        node_version: process.version,
        platform: process.platform,
        cwd: process.cwd(),
        route: req.originalUrl,
        method: req.method
      }
    });
  }
};

module.exports = errorHandler;
