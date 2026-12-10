const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');
const envConfig = require('../config/env.config');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(ApiError.unauthorized('Không tìm thấy Token xác thực. Vui lòng đăng nhập.'));
  }

  try {
    if (req.isSecureMode) {
      // SECURE MODE: Verify signature strictly using secret key & expiry
      const decoded = jwt.verify(token, envConfig.jwt.secret);
      const user = await userRepository.findById(decoded.id);
      if (!user) {
        return next(ApiError.unauthorized('Tài khoản không tồn tại hoặc đã bị thu hồi quyền.'));
      }
      req.user = user;
      next();
    } else {
      // VULNERABLE MODE (OWASP #3 Broken Auth): Decodes payload without signature verification
      const decoded = jwt.decode(token);
      if (!decoded) {
        return next(ApiError.unauthorized('Token không hợp lệ.'));
      }
      req.user = decoded;
      next();
    }
  } catch (err) {
    return next(ApiError.unauthorized('Token đã hết hạn hoặc không hợp lệ.'));
  }
};

module.exports = authenticateToken;
