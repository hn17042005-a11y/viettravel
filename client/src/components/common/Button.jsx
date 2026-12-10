import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  type = 'button',
  onClick,
  disabled = false,
  loading = false,
  style = {},
  className = '',
  icon: Icon = null
}) => {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.45rem',
    padding: '0.55rem 1.1rem',
    borderRadius: '8px',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.65 : 1,
    transition: 'all 0.2s ease',
    border: 'none',
  };

  const variants = {
    primary: { background: '#0194f3', color: '#ffffff' },
    danger: { background: '#ef4444', color: '#ffffff' },
    success: { background: '#10b981', color: '#ffffff' },
    outline: { background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1' },
    ghost: { background: 'transparent', color: '#64748b' }
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{ ...baseStyles, ...(variants[variant] || variants.primary), ...style }}
      className={className}
    >
      {Icon && <Icon size={16} />}
      {loading ? 'Đang xử lý...' : children}
    </button>
  );
};

export default Button;
