const systemService = require('../services/system.service');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

class SystemController {
  // [OWASP #1 OS Command Injection]
  async pingPartner(req, res, next) {
    try {
      const host = req.query.host;
      const isSecureMode = req.isSecureMode;
      const result = await systemService.pingPartnerServer({ host, isSecureMode });
      return ApiResponse.success(res, result);
    } catch (err) {
      next(err);
    }
  }

  // [OWASP #10 Unvalidated Redirects]
  redirectPartner(req, res, next) {
    try {
      const targetUrl = req.query.url;
      const isSecureMode = req.isSecureMode;
      const result = systemService.validateRedirectUrl({ targetUrl, isSecureMode });

      if (!result.isAllowed) {
        return res.status(400).send(`
          <h3>[Phòng thủ Unvalidated Redirects]</h3>
          <p>Cảnh báo bảo mật: Trang web đích <strong>${targetUrl}</strong> không nằm trong danh sách đối tác tin cậy được phê duyệt!</p>
          <a href="/">Quay về trang chủ an toàn</a>
        `);
      }

      return res.redirect(result.url);
    } catch (err) {
      next(err);
    }
  }

  // [OWASP #6 Security Misconfiguration]
  triggerCrash(req, res, next) {
    const err = new Error('DatabaseConnectionTimeout: Connection pool exhausted to /var/data/travel_prod.db');
    err.code = 'SQLITE_BUSY';
    next(err);
  }
}

module.exports = new SystemController();
