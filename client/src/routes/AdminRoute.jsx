import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSecurity } from '../context/SecurityContext';

// Guard for the admin area.
// - Not logged in            -> redirect to /login
// - Admin                    -> allowed
// - Customer, SECURE mode    -> 403 page
// - Customer, VULNERABLE mode -> allowed on purpose (OWASP #8 – Failure to Restrict URL Access:
//   the link is only hidden in the navbar, typing /admin in the address bar still works)
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const { isSecureMode, modeLoaded } = useSecurity();

  if (loading || !modeLoaded) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Đang xác thực phiên làm việc...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin && isSecureMode) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '1.5rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <ShieldX size={56} color="#ef4444" style={{ margin: '0 auto 1rem auto' }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>403 – Không có quyền truy cập</h1>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Trang này chỉ dành cho quản trị viên.</p>
          <Link to="/" style={{ color: '#0194f3', fontWeight: 700 }}>← Về trang chủ</Link>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminRoute;
