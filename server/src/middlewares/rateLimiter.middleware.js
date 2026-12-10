const rateLimit = require('express-rate-limit');

// Rate Limiter for Login (OWASP #3 Broken Authentication Prevention)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit 5 failed attempts per IP
  skipSuccessfulRequests: true, // Only failed logins count toward the limit
  message: {
    success: false,
    statusCode: 429,
    message: 'Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.',
    meta: {
      timestamp: new Date().toISOString()
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const conditionalRateLimiter = (req, res, next) => {
  if (req.isSecureMode) {
    return authLimiter(req, res, next);
  }
  next();
};

module.exports = {
  authLimiter,
  conditionalRateLimiter,
};
