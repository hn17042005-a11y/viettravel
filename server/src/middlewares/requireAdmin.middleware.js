const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');
const envConfig = require('../config/env.config');
const ROLES = require('../constants/roles.constant');

// Strict admin guard for the admin control panel (security mode switch, database reset, lab guide).
// Unlike authenticateToken + requireRole, this NEVER depends on the current security mode:
// the JWT signature is always verified and the role is read from the database, not from the token.
// Otherwise, in VULNERABLE mode anyone could forge an "admin" token and turn the protections off.
const requireAdmin = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(ApiError.unauthorized('Vui lòng đăng nhập bằng tài khoản quản trị.'));
  }

  try {
    const decoded = jwt.verify(token, envConfig.jwt.secret);
    const user = await userRepository.findById(decoded.id);

    if (!user || user.role !== ROLES.ADMIN) {
      return next(ApiError.forbidden('Chỉ quản trị viên mới được thực hiện thao tác này.'));
    }

    req.user = user;
    next();
  } catch (err) {
    return next(ApiError.unauthorized('Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'));
  }
};

module.exports = requireAdmin;
