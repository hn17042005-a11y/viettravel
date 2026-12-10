const { exec } = require('child_process');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

class SystemService {
  // [OWASP #1 OS Command Injection]
  async pingPartnerServer({ host, isSecureMode }) {
    if (!host) {
      throw ApiError.badRequest('Vui lòng cung cấp host để kiểm tra mạng.');
    }

    if (isSecureMode) {
      // SECURE MODE: Strict regex check
      const validHostRegex = /^([a-zA-Z0-9.-]+)$/;
      if (!validHostRegex.test(host) || host.includes('&') || host.includes('|') || host.includes(';') || host.includes('`')) {
        logger.security('Command Injection Blocked', `Suspicious characters in host: "${host}"`);
        throw ApiError.badRequest('[Phòng thủ Command Injection] Tên miền không hợp lệ! Phát hiện ký tự shell nguy hiểm.');
      }

      return new Promise((resolve, reject) => {
        exec(`ping -n 1 ${host}`, (err, stdout, stderr) => {
          if (err) {
            return reject(ApiError.internal('Không thể kết nối đến máy chủ đối tác.', err.message));
          }
          resolve({
            mode: 'SECURE',
            output: stdout
          });
        });
      });
    } else {
      // VULNERABLE MODE: Concatenates user input into shell command
      const command = `ping -n 1 ${host}`;
      logger.security('OS Command Injection', `Executing raw command: "${command}"`);

      return new Promise((resolve) => {
        exec(command, (err, stdout, stderr) => {
          resolve({
            mode: 'VULNERABLE',
            commandExecuted: command,
            output: stdout || stderr || (err ? err.message : '')
          });
        });
      });
    }
  }

  // [OWASP #10 Unvalidated Redirects]
  validateRedirectUrl({ targetUrl, isSecureMode }) {
    if (!targetUrl) {
      throw ApiError.badRequest('Thiếu tham số url để chuyển hướng.');
    }

    if (isSecureMode) {
      const allowedDomains = ['agoda.com', 'booking.com', 'vietnamairlines.com', 'travel.local'];
      
      // Allow relative local URL
      if (targetUrl.startsWith('/') && !targetUrl.startsWith('//')) {
        return { isAllowed: true, url: targetUrl };
      }

      try {
        const parsed = new URL(targetUrl);
        const isAllowed = allowedDomains.some(
          d => parsed.hostname === d || parsed.hostname.endsWith('.' + d)
        );

        if (!isAllowed) {
          logger.security('Unvalidated Redirect Blocked', `Target domain not in whitelist: "${targetUrl}"`);
          return { isAllowed: false, url: targetUrl, error: `Tên miền [${parsed.hostname}] không thuộc danh sách đối tác tin cậy.` };
        }

        return { isAllowed: true, url: targetUrl };
      } catch (e) {
        throw ApiError.badRequest('URL không hợp lệ.');
      }
    } else {
      // VULNERABLE MODE: Unchecked redirect
      logger.security('Unvalidated Redirect', `Redirecting to untrusted URL: "${targetUrl}"`);
      return { isAllowed: true, url: targetUrl };
    }
  }
}

module.exports = new SystemService();
