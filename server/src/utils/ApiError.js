const STATUS_CODES = require('../constants/statusCodes.constant');

class ApiError extends Error {
  constructor(statusCode = STATUS_CODES.INTERNAL_SERVER_ERROR, message = 'Internal Server Error', errors = null, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, errors = null) {
    return new ApiError(STATUS_CODES.BAD_REQUEST, message, errors);
  }

  static unauthorized(message = 'Chưa xác thực hoặc token không hợp lệ') {
    return new ApiError(STATUS_CODES.UNAUTHORIZED, message);
  }

  static forbidden(message = 'Truy cập bị từ chối do không đủ quyền') {
    return new ApiError(STATUS_CODES.FORBIDDEN, message);
  }

  static notFound(message = 'Không tìm thấy tài nguyên yêu cầu') {
    return new ApiError(STATUS_CODES.NOT_FOUND, message);
  }

  static internal(message = 'Lỗi máy chủ nội bộ', errors = null) {
    return new ApiError(STATUS_CODES.INTERNAL_SERVER_ERROR, message, errors, false);
  }
}

module.exports = ApiError;
