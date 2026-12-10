import React, { useState } from 'react';
import { adminService } from './adminService';
import { API_BASE_URL } from '../../api/axiosClient';
import { Terminal, Server, ExternalLink } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const AdminSystemToolsPage = () => {
  // Ping Command Injection State
  const [pingHost, setPingHost] = useState('127.0.0.1 & whoami');
  const [pingOutput, setPingOutput] = useState('');
  const [pingLoading, setPingLoading] = useState(false);

  // Misconfiguration Crash State
  const [crashOutput, setCrashOutput] = useState(null);

  // OWASP #1 OS Command Injection Ping
  const handleRunPing = async (e) => {
    e.preventDefault();
    setPingLoading(true);
    setPingOutput('');
    try {
      const res = await adminService.pingPartner(pingHost);
      setPingOutput(res.data?.output || JSON.stringify(res.data, null, 2));
    } catch (err) {
      setPingOutput(err.message || 'Lỗi thực thi');
    } finally {
      setPingLoading(false);
    }
  };

  // OWASP #6 Security Misconfiguration Crash
  const handleTriggerError = async () => {
    setCrashOutput(null);
    try {
      await adminService.triggerCrash();
    } catch (err) {
      setCrashOutput(err.raw || { message: err.message });
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Công cụ hệ thống</h1>
          <p>Kiểm tra kết nối đối tác, xử lý lỗi máy chủ và chuyển hướng liên kết.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* MODULE 1: OS Command Injection */}
        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', color: '#0f172a' }}>
            <Terminal size={18} color="#2563eb" /> OWASP #1: OS Command Injection
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1rem' }}>
            Tính năng kiểm tra kết nối (ping) máy chủ đối tác:
          </p>

          <form onSubmit={handleRunPing}>
            <Input
              value={pingHost}
              onChange={(e) => setPingHost(e.target.value)}
              placeholder="Nhập IP hoặc domain..."
            />

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
              <button
                type="button"
                onClick={() => setPingHost('127.0.0.1 & whoami')}
                style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: 4, fontSize: '0.75rem', border: '1px solid #cbd5e1', cursor: 'pointer' }}
              >
                Payload: 127.0.0.1 & whoami
              </button>
              <button
                type="button"
                onClick={() => setPingHost('127.0.0.1 & dir')}
                style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: 4, fontSize: '0.75rem', border: '1px solid #cbd5e1', cursor: 'pointer' }}
              >
                Payload: 127.0.0.1 & dir
              </button>
            </div>

            <Button type="submit" variant="primary" style={{ width: '100%' }} loading={pingLoading}>
              Kiểm Tra Ping
            </Button>
          </form>

          {pingOutput && (
            <div className="code-box" style={{ maxHeight: 180, marginTop: '1rem' }}>
              <pre>{pingOutput}</pre>
            </div>
          )}
        </Card>

        {/* MODULE 2: Security Misconfiguration */}
        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', color: '#0f172a' }}>
            <Server size={18} color="#059669" /> OWASP #6: Security Misconfiguration
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1rem' }}>
            Kiểm tra phản hồi của hệ thống khi gặp Exception máy chủ:
          </p>

          <button
            type="button"
            onClick={handleTriggerError}
            style={{ background: '#f43f5e', color: 'white', padding: '0.65rem 1rem', borderRadius: 8, width: '100%', fontWeight: 600, border: 'none', cursor: 'pointer', marginBottom: '1rem' }}
          >
            🔥 Kích Hoạt Exception Để Test Lỗi
          </button>
{/* 
          {crashOutput && (
            <div className="code-box" style={{ maxHeight: 220, fontSize: '0.75rem' }}>
              <pre>{JSON.stringify(crashOutput, null, 2)}</pre>
            </div>
          )} */}
        </Card>

        {/* MODULE 3: Unvalidated Redirects */}
        <Card padding="1.5rem">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', color: '#0f172a' }}>
            <ExternalLink size={18} color="#d97706" /> OWASP #10: Unvalidated Redirects
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '1rem' }}>
            Chuyển hướng khách hàng sang cổng đối tác thanh toán:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <a
              href={`${API_BASE_URL}/system/redirect?url=https://phishing-travel-scam.com`}
              target="_blank"
              rel="noreferrer"
              style={{ background: '#fee2e2', color: '#991b1b', padding: '0.6rem 0.8rem', borderRadius: 8, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid #fca5a5' }}
            >
              <ExternalLink size={14} /> Chuyển hướng sang trang Giả Mạo (Phishing)
            </a>

            <a
              href={`${API_BASE_URL}/system/redirect?url=https://vietnamairlines.com`}
              target="_blank"
              rel="noreferrer"
              style={{ background: '#ecfdf5', color: '#065f46', padding: '0.6rem 0.8rem', borderRadius: 8, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid #6ee7b7' }}
            >
              <ExternalLink size={14} /> Chuyển hướng sang Đối Tác Tin Cậy (VietnamAirlines)
            </a>
          </div>
        </Card>
      </div>
    </>
  );
};

export default AdminSystemToolsPage;
