import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}) {
  const classes = [
    'btn',
    variant === 'primary' ? 'btn-primary' : 'btn-secondary',
    size === 'sm' ? 'btn-sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}

export function StatusPill({ status }) {
  const isOpen = status === 'Dibuka';
  return (
    <span className={`status-pill ${isOpen ? 'is-open' : 'is-closed'}`}>
      <span className="status-pill-dot" />
      {status}
    </span>
  );
}

export function NewBadge({ label = 'BARU' }) {
  return <span className="badge-new">{label}</span>;
}

export function AlertBanner({ variant = 'error', icon: Icon, children }) {
  return (
    <div className={`alert-banner is-${variant}`} role="alert">
      {Icon && <Icon size={18} style={{ flexShrink: 0, marginTop: variant === 'warning' ? 1 : 0 }} />}
      <div>{children}</div>
    </div>
  );
}
