import React from 'react';

const Badge = ({ variant = 'info', children, style = {}, className = '' }) => {
  const variantStyles = {
    info: { background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd' },
    success: { background: '#dcfce7', color: '#15803d', border: '1px solid #86efac' },
    danger: { background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' },
    warning: { background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' },
    secret: { background: '#fef3c7', color: '#b45309', border: '1px dashed #f59e0b', fontWeight: 800 }
  };

  return (
    <span
      className={`badge ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.3rem',
        padding: '0.25rem 0.6rem',
        borderRadius: '6px',
        fontSize: '0.75rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.025em',
        ...(variantStyles[variant] || variantStyles.info),
        ...style
      }}
    >
      {children}
    </span>
  );
};

export default Badge;
