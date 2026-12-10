const { exec } = require('child_process');
const path = require('path');
const logger = require('../utils/logger');

class LabService {
  getOwaspCatalog() {
    return [
      {
        id: 1,
        code: 'A1-Injection',
        name: 'Injection (SQLi & OS Command Injection)',
        feature: 'Tìm kiếm tour du lịch / Kiểm tra ping server đối tác',
        vuln_scenario: '1. Nhập %\' OR 1=1 -- vào ô tìm kiếm để xem tour VIP nội bộ ẩn.\n2. Nhập 127.0.0.1 & whoami vào ô ping để chạy lệnh hệ điều hành.',
        secure_defense: 'Sử dụng Parameterized Query (Prepared Statement) và Whitelist Regex cho hostname.'
      },
      {
        id: 2,
        code: 'A2-XSS',
        name: 'Cross Site Scripting (XSS)',
        feature: 'Đánh giá / Review chuyến đi',
        vuln_scenario: 'Gửi bình luận: <img src=x onerror="alert(\'XSS Hack: \' + localStorage.getItem(\'viettravel_auth_token\'))">. Kích hoạt mã độc đánh cắp session.',
        secure_defense: 'Lọc/mã hóa ký tự HTML (escapeHtml/DOMPurify) trước khi lưu và hiển thị.'
      },
      {
        id: 3,
        code: 'A3-Broken-Auth',
        name: 'Broken Authentication and Session Management',
        feature: 'Đăng nhập & Quản lý phiên',
        vuln_scenario: 'Không có Rate Limiting, cho phép Brute-force mật khẩu vô hạn. Token không có thời hạn hết hạn.',
        secure_defense: 'Giới hạn số lần thử (express-rate-limit 5 lần/15 phút) và đặt thời hạn JWT (expiresIn: 2h).'
      },
      {
        id: 4,
        code: 'A4-IDOR',
        name: 'Insecure Direct Object References (IDOR)',
        feature: 'Xem chi tiết vé/hóa đơn đặt tour (/api/v1/bookings/:id)',
        vuln_scenario: 'Khách A đặt vé #101, nhưng đổi URL sang #102 là xem trộm toàn bộ thông tin cá nhân và thẻ tín dụng của khách B.',
        secure_defense: 'Kiểm tra quyền sở hữu: verify req.user.id === booking.user_id tại Service layer.'
      },
      {
        id: 5,
        code: 'A5-CSRF',
        name: 'Cross Site Request Forgery (CSRF)',
        feature: 'Hủy vé tour (/api/v1/bookings/:id/cancel)',
        vuln_scenario: 'Trang web độc hại của hacker âm thầm gửi POST request hủy vé của người dùng đang đăng nhập.',
        secure_defense: 'Bắt buộc Anti-CSRF token hoặc Custom Header (X-Requested-With: XMLHttpRequest).'
      },
      {
        id: 6,
        code: 'A6-Misconfiguration',
        name: 'Security Misconfiguration',
        feature: 'Xử lý lỗi hệ thống & HTTP Headers',
        vuln_scenario: 'Lỗi máy chủ trả về toàn bộ Stack trace, đường dẫn thư mục nguồn C:\\... và thông tin môi trường.',
        secure_defense: 'Sử dụng Helmet bảo vệ HTTP headers và ẩn Stack Trace khi gặp lỗi trong môi trường production.'
      },
      {
        id: 7,
        code: 'A7-Insecure-Crypto',
        name: 'Insecure Cryptographic Storage',
        feature: 'Lưu mật khẩu người dùng & số thẻ thanh toán',
        vuln_scenario: 'Lưu mật khẩu dưới dạng Plaintext và số thẻ tín dụng nguyên gốc 4532-... trong cơ sở dữ liệu.',
        secure_defense: 'Băm mật khẩu bằng Bcrypt có Salt ngẫu nhiên và mã hóa thẻ bằng AES-256-CBC.'
      },
      {
        id: 8,
        code: 'A8-Broken-Access-Control',
        name: 'Failure to Restrict URL Access',
        feature: 'Trang Quản trị xóa/tạo tour (/api/v1/tours)',
        vuln_scenario: 'Chỉ ẩn nút ở giao diện React, khách thường gọi API POST/DELETE trực tiếp vẫn xóa được tour.',
        secure_defense: 'Kiểm tra quyền Role ở cấp độ Middleware Backend cho mọi API nhạy cảm.'
      },
      {
        id: 9,
        code: 'A9-Transport-Layer',
        name: 'Insufficient Transport Layer Protection',
        feature: 'Đường truyền HTTP vs HTTPS',
        vuln_scenario: 'Truyền thông tin thẻ và mật khẩu qua HTTP trần, dễ bị nghe lén (Sniffing) qua Wireshark.',
        secure_defense: 'Cấu hình SSL/TLS (HTTPS) và bật cờ Secure, HttpOnly cho Cookie.'
      },
      {
        id: 10,
        code: 'A10-Unvalidated-Redirects',
        name: 'Unvalidated Redirects and Forwards',
        feature: 'Chuyển hướng đến đối tác liên kết (/api/v1/system/redirect?url=...)',
        vuln_scenario: 'Kẻ tấn công gửi link: /api/v1/system/redirect?url=https://phishing-travel-scam.com để lừa người dùng.',
        secure_defense: 'Kiểm tra Whitelist danh sách tên miền đối tác được phê duyệt.'
      }
    ];
  }

  async resetDatabase() {
    const seedScript = path.resolve(__dirname, '../config/seed.js');
    return new Promise((resolve, reject) => {
      exec(`node "${seedScript}"`, (err, stdout, stderr) => {
        if (err) {
          logger.error('Failed to reset database', err);
          return reject(err);
        }
        logger.info('Database reset to clean sample state');
        resolve(stdout);
      });
    });
  }
}

module.exports = new LabService();
