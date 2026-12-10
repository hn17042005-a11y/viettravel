import React from 'react';

const Input = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  helperText = '',
  style = {},
  inputStyle = {},
  name,
  icon: Icon = null
}) => {
  return (
    <div style={{ marginBottom: '1rem', ...style }}>
      {label && (
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
          {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && (
          <div style={{ position: 'absolute', left: '0.75rem', color: '#94a3b8', pointerEvents: 'none' }}>
            <Icon size={18} />
          </div>
        )}
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className="input-field"
          style={{
            width: '100%',
            padding: '0.65rem 0.9rem',
            paddingLeft: Icon ? '2.3rem' : '0.9rem',
            borderRadius: '8px',
            border: error ? '1px solid #f87171' : '1px solid #cbd5e1',
            fontSize: '0.9rem',
            outline: 'none',
            ...inputStyle
          }}
        />
      </div>

      {helperText && !error && (
        <small style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
          {helperText}
        </small>
      )}

      {error && (
        <small style={{ display: 'block', fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem' }}>
          {error}
        </small>
      )}
    </div>
  );
};

export default Input;
