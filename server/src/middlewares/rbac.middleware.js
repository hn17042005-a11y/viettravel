const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

// Role-Based Access Control (RBAC) Middleware
// [OWASP #8: Failure to Restrict URL Access]
const requireRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Yêu cầu đăng nhập trước khi thực hiện.'));
    }

    if (req.isSecureMode) {
      // SECURE: Enforce role check on backend
      if (req.user.role !== requiredRole) {
        logger.security('RBAC Blocked', `User ${req.user.username} [${req.user.role}] attempted action requiring [${requiredRole}]`);
        return next(ApiError.forbidden(`Truy cập bị từ chối: Cần quyền [${requiredRole}] để thực hiện.`));
      }
      next();
    } else {
      // VULNERABLE: Bypasses check (backend assumes only frontend hides the button!)
      logger.security('RBAC Bypassed', `User ${req.user.username} [${req.user.role}] accessed [${requiredRole}] endpoint: ${req.originalUrl}`);
      next();
    }
  };
};

module.exports = requireRole;
