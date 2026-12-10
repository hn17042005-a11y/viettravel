import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const columns = [
  {
    title: 'Về VietTravel',
    links: [
      { label: 'Cách đặt tour', to: '/' },
      { label: 'Liên hệ chúng tôi', to: '/' },
      { label: 'Trợ giúp', to: '/' },
    ],
  },
  {
    title: 'Sản phẩm',
    links: [
      { label: 'Tour du lịch', to: '/' },
      { label: 'Vé & hóa đơn', to: '/bookings' },
    ],
  },
  {
    title: 'Tài khoản',
    links: [
      { label: 'Đăng nhập', to: '/login' },
      { label: 'Đăng ký', to: '/register' },
    ],
  },
];

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo" style={{ color: '#fff' }}>
            <span className="logo-mark"><Compass size={22} /></span>
            <span>VietTravel</span>
          </Link>
          <p style={{ marginTop: '0.9rem', maxWidth: 280, color: '#9ca3af', fontSize: '0.85rem' }}>
            Nền tảng đặt tour du lịch trực tuyến hàng đầu Việt Nam. Khám phá, đặt chỗ và trải nghiệm hành trình của bạn.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="footer-title">{col.title}</h4>
            <ul className="footer-list">
              {col.links.map((l) => (
                <li key={l.label}><Link to={l.to}>{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer-bottom">
        <div className="container">© 2026 VietTravel. Bảo lưu mọi quyền.</div>
      </div>
    </footer>
  );
};

export default Footer;
