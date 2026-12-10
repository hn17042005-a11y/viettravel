import React from 'react';

const Card = ({ children, style = {}, className = '', padding = '1.5rem', hoverable = false }) => {
  return (
    <div
      className={`card ${hoverable ? 'hoverable' : ''} ${className}`}
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding,
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
        ...style
      }}
    >
      {children}
    </div>
  );
};

export default Card;
