import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, RotateCcw, ExternalLink, Copy, Check, Users } from 'lucide-react';
import { useSecurity } from '../../context/SecurityContext';
import { useAuth } from '../../context/AuthContext';
import { SECURITY_MODES } from '../../constants/security.constant';
import { securityService } from './securityService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

const XSS_PAYLOAD = "<img src=x onerror=\"alert('XSS Exploit! Token: ' + localStorage.getItem('viettravel_auth_token'))\">";

// How to demo each vulnerability in the customer-facing site (the guide text comes from the server)
const DEMO_STEPS = {
  1: {
    steps: [
      'Trang chủ → ô tìm kiếm tour → nhập payload SQLi: tour nội bộ bị ẩn sẽ hiện ra.',
      'Công cụ hệ thống → Ping máy chủ đối tác → nhập payload để chạy lệnh hệ điều hành.',
    ],
    payloads: ["%' OR 1=1 --", '127.0.0.1 & whoami', '127.0.0.1 & dir'],
    links: [{ to: '/', label: 'Trang chủ' }, { to: '/admin/system', label: 'Công cụ hệ thống' }],
  },
  2: {
    steps: [
      'Mở chi tiết một tour → gửi đánh giá với payload bên dưới.',
      'Tải lại trang: ở chế độ LỖ HỔNG, script chạy và hiện token đăng nhập.',
    ],
    payloads: [XSS_PAYLOAD, "<b style='color:red'>Tour rất tuyệt vời!</b>"],
    links: [{ to: '/tours/1', label: 'Chi tiết tour #1' }],
  },
  3: {
    steps: [
      'Đăng xuất → đăng nhập sai mật khẩu liên tục hơn 5 lần.',
      'LỖ HỔNG: không bị chặn (brute-force được). AN TOÀN: bị khóa 15 phút sau 5 lần sai.',
    ],
    links: [{ to: '/login', label: 'Trang đăng nhập' }],
  },
  4: {
    steps: [
      'Đăng nhập nguyenvana (sở hữu vé #101) → Vé & Hóa Đơn → Tra cứu vé theo mã 102.',
      'LỖ HỔNG: xem được CCCD và thẻ của tranthib. AN TOÀN: bị từ chối (403).',
    ],
    payloads: ['102'],
    links: [{ to: '/bookings', label: 'Vé & Hóa Đơn' }],
  },
  5: {
    steps: [
      'Đăng nhập nguyenvana trên trình duyệt.',
      'Mở file attacker-site/csrf-exploit.html trên cùng trình duyệt: trang độc hại tự gửi yêu cầu hủy vé #101.',
      'Quay lại Vé & Hóa Đơn để kiểm tra trạng thái vé (reset database để thử lại).',
    ],
    links: [{ to: '/bookings', label: 'Vé & Hóa Đơn' }],
  },
  6: {
    steps: ['Công cụ hệ thống → bấm "Kích Hoạt Exception": LỖ HỔNG trả về stack trace và đường dẫn mã nguồn.'],
    links: [{ to: '/admin/system', label: 'Công cụ hệ thống' }],
  },
  7: {
    steps: [
      'Đăng ký tài khoản mới hoặc đặt một tour mới.',
      'Mở server/database/travel.db: LỖ HỔNG lưu mật khẩu (password_plain) và số thẻ (credit_card) dạng thô; AN TOÀN dùng BCrypt và AES-256.',
    ],
    links: [{ to: '/register', label: 'Trang đăng ký' }, { to: '/tours/1', label: 'Đặt tour' }],
  },
  8: {
    steps: [
      'Đăng nhập nguyenvana (khách thường). Link "Trang Quản Trị" bị ẩn trên menu.',
      'Gõ trực tiếp /admin/tours vào thanh địa chỉ → bấm Xóa tour.',
      'LỖ HỔNG: vào được và xóa được. AN TOÀN: trang báo 403, API trả 403.',
    ],
    links: [{ to: '/admin/tours', label: 'Quản lý Tour' }],
  },
  9: {
    steps: ['Dùng Wireshark bắt gói tin trên cổng 5000 khi đăng nhập/đặt tour: dữ liệu đi qua HTTP không mã hóa.'],
  },
  10: {
    steps: ['Công cụ hệ thống → bấm link chuyển hướng Phishing: LỖ HỔNG chuyển tới domain giả mạo, AN TOÀN chặn domain ngoài whitelist.'],
    links: [{ to: '/admin/system', label: 'Công cụ hệ thống' }],
  },
};

const TEST_ACCOUNTS = [
  { username: 'admin', password: 'admin123', role: 'Quản trị viên', note: 'Toàn quyền quản trị' },
  { username: 'nguyenvana', password: 'password123', role: 'Khách hàng', note: 'Sở hữu vé #101' },
  { username: 'tranthib', password: 'password123', role: 'Khách hàng', note: 'Sở hữu vé #102' },
];

const CopyChip = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt('Sao chép payload:', text);
    }
  };

  return (
    <button type="button" className="payload-chip" onClick={handleCopy} title="Bấm để sao chép">
      <code>{text}</code>
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
};

const AdminSecurityPage = () => {
  const { isSecureMode, changeSecurityMode } = useSecurity();
  const { isAdmin } = useAuth();

  const [guide, setGuide] = useState([]);
  const [guideError, setGuideError] = useState('');
  const [msg, setMsg] = useState('');
  const [switching, setSwitching] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    const fetchGuide = async () => {
      try {
        const res = await securityService.getSecurityGuide();
        if (res.success && res.data) setGuide(res.data.vulnerabilities || []);
      } catch (err) {
        setGuideError(err.message || 'Không tải được tài liệu bảo mật.');
      }
    };
    fetchGuide();
  }, []);

  const handleToggleMode = async () => {
    const nextMode = isSecureMode ? SECURITY_MODES.VULNERABLE : SECURITY_MODES.SECURE;
    const label = nextMode === SECURITY_MODES.SECURE ? 'AN TOÀN' : 'LỖ HỔNG';
    if (!window.confirm(`Chuyển toàn bộ hệ thống sang chế độ ${label}? Mọi người dùng sẽ chịu ảnh hưởng ngay lập tức.`)) return;

    setSwitching(true);
    setMsg('');
    try {
      const res = await changeSecurityMode(nextMode);
      setMsg(`✅ ${res.message}`);
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    } finally {
      setSwitching(false);
    }
  };

  const handleResetDb = async () => {
    if (!window.confirm('Khôi phục cơ sở dữ liệu về dữ liệu mẫu ban đầu? Mọi thay đổi (tour, vé, đánh giá, tài khoản mới) sẽ bị xóa.')) return;
    setResetting(true);
    setMsg('');
    try {
      const res = await securityService.resetDatabase();
      setMsg(`✅ ${res.message}`);
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Bảo mật hệ thống</h1>
          <p>Cấu hình chế độ bảo mật và tài liệu kiểm thử 10 lỗ hổng OWASP trên VietTravel.</p>
        </div>
        <Button variant="outline" icon={RotateCcw} onClick={handleResetDb} loading={resetting}>
          Reset Database Mẫu
        </Button>
      </div>

      {msg && (
        <div style={{ padding: '0.85rem 1.2rem', borderRadius: 8, background: '#fff', border: '1px solid #cbd5e1', marginBottom: '1.5rem', fontWeight: 600 }}>
          {msg}
        </div>
      )}

      {/* Security mode */}
      <div className={`mode-panel ${isSecureMode ? 'secure' : 'vulnerable'}`}>
        <div>
          <div className="mode-panel-title">
            {isSecureMode ? <ShieldCheck size={24} /> : <ShieldAlert size={24} />}
            <span>{isSecureMode ? 'SECURE MODE: đang phòng vệ' : 'VULNERABLE MODE: đang mở lỗ hổng'}</span>
          </div>
          <p>
            {isSecureMode
              ? 'Đang áp dụng Parameterized Query, chống XSS, kiểm tra quyền sở hữu, AES-256, Anti-CSRF Header, RBAC, Rate Limit.'
              : 'Các đoạn mã dễ bị tấn công đang được kích hoạt để trình diễn Proof-of-Concept.'}
            {' '}Thiết lập áp dụng cho <strong>toàn bộ người dùng</strong> và được lưu trên máy chủ.
          </p>
          {!isAdmin && (
            <p style={{ color: '#b91c1c', fontWeight: 600 }}>Bạn không phải quản trị viên: máy chủ sẽ từ chối thao tác đổi chế độ.</p>
          )}
        </div>

        <Button
          variant={isSecureMode ? 'danger' : 'success'}
          onClick={handleToggleMode}
          loading={switching}
          style={{ padding: '0.65rem 1.3rem' }}
        >
          {isSecureMode ? 'Chuyển sang Chế Độ Lỗ Hổng' : 'Chuyển sang Chế Độ An Toàn'}
        </Button>
      </div>

      {/* Test accounts */}
      <Card padding="1.4rem" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem' }}>
          <Users size={18} /> Tài khoản thử nghiệm
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr><th>Tên đăng nhập</th><th>Mật khẩu</th><th>Vai trò</th><th>Ghi chú</th></tr>
            </thead>
            <tbody>
              {TEST_ACCOUNTS.map((a) => (
                <tr key={a.username}>
                  <td><strong>{a.username}</strong></td>
                  <td><code>{a.password}</code></td>
                  <td>{a.role}</td>
                  <td>{a.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* OWASP guide */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '1rem' }}>Kịch bản kiểm thử OWASP Top 10</h2>

      {guideError && <p style={{ color: '#b91c1c', fontWeight: 600 }}>{guideError}</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {guide.map((vuln) => {
          const demo = DEMO_STEPS[vuln.id] || {};
          return (
            <Card key={vuln.id} padding="1.4rem">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Badge variant="secret">#{vuln.id} {vuln.code}</Badge>
                  <strong style={{ fontSize: '1.08rem', color: '#0f172a' }}>{vuln.name}</strong>
                </div>
                <Badge variant="info">{vuln.feature}</Badge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
                <div className="guide-box danger">
                  <strong>⚠️ Kịch bản tấn công (Vulnerable)</strong>
                  <p>{vuln.vuln_scenario}</p>
                </div>
                <div className="guide-box safe">
                  <strong>🛡️ Biện pháp phòng vệ (Secure)</strong>
                  <p>{vuln.secure_defense}</p>
                </div>
              </div>

              {demo.steps && (
                <div style={{ fontSize: '0.86rem', color: '#334155' }}>
                  <strong>Các bước demo:</strong>
                  <ol style={{ margin: '0.4rem 0 0.6rem 1.2rem', lineHeight: 1.6 }}>
                    {demo.steps.map((s) => <li key={s}>{s}</li>)}
                  </ol>
                </div>
              )}

              {demo.payloads && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
                  {demo.payloads.map((p) => <CopyChip key={p} text={p} />)}
                </div>
              )}

              {demo.links && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {demo.links.map((l) => (
                    <Link key={l.to} to={l.to} target={l.to.startsWith('/admin') ? undefined : '_blank'}>
                      <Button variant="outline" style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}>
                        {l.label} <ExternalLink size={13} />
                      </Button>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
};

export default AdminSecurityPage;
