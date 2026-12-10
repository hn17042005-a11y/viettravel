const labService = require('../services/lab.service');
const securitySettings = require('../services/securitySettings.service');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { SECURITY_MODES } = require('../constants/security.constant');

class LabController {
  // Public: the client needs the current mode to render content accordingly (e.g. reviews)
  getSecurityMode(req, res, next) {
    try {
      return ApiResponse.success(res, { mode: securitySettings.getMode() });
    } catch (err) {
      next(err);
    }
  }

  // Admin only: switch the whole system between SECURE and VULNERABLE
  async setSecurityMode(req, res, next) {
    try {
      const { mode } = req.body;
      if (!Object.values(SECURITY_MODES).includes(mode)) {
        throw ApiError.badRequest(`Chế độ không hợp lệ. Giá trị cho phép: ${Object.values(SECURITY_MODES).join(', ')}`);
      }

      const newMode = await securitySettings.setMode(mode);
      logger.security('Security Mode Changed', `Admin ${req.user.username} switched system to [${newMode.toUpperCase()}]`);

      return ApiResponse.success(
        res,
        { mode: newMode },
        newMode === SECURITY_MODES.SECURE
          ? 'Đã bật chế độ AN TOÀN cho toàn hệ thống.'
          : 'Đã chuyển sang chế độ LỖ HỔNG cho toàn hệ thống.'
      );
    } catch (err) {
      next(err);
    }
  }

  getOwaspGuide(req, res, next) {
    try {
      const vulnerabilities = labService.getOwaspCatalog();
      return ApiResponse.success(res, {
        title: 'OWASP Top 10 Security Lab - Hệ Thống Quản Lý Du Lịch',
        count: vulnerabilities.length,
        vulnerabilities
      });
    } catch (err) {
      next(err);
    }
  }

  async resetDatabase(req, res, next) {
    try {
      await labService.resetDatabase();
      return ApiResponse.success(res, null, 'Cơ sở dữ liệu mẫu đã được khôi phục thành công về trạng thái ban đầu!');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new LabController();
