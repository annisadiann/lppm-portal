import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Calendar,
  CalendarX2,
  Check,
  ChevronDown,
  Info,
} from 'lucide-react';
import { formatDateSlash, formatRupiah, parseRupiahInput } from '../../data/initialData';

export function FieldLabel({ label, required = false, htmlFor }) {
  return (
    <label className="form-label" htmlFor={htmlFor}>
      {label}
      {required && <span className="form-required">*</span>}
    </label>
  );
}

export function FieldError({ message }) {
  if (!message) return null;
  return (
    <div className="form-error-msg" role="alert">
      <AlertCircle size={14} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  );
}

export function FieldHelper({ message }) {
  if (!message) return null;
  return (
    <div className="form-helper-msg">
      <Info size={14} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  );
}

export function TextInput({
  id,
  label,
  required,
  value,
  onChange,
  placeholder,
  error,
  helper,
  soft = false,
  disabled = false,
}) {
  return (
    <div className="form-field">
      {label && <FieldLabel label={label} required={required} htmlFor={id} />}
      <div className="form-control-wrap">
        <input
          id={id}
          type="text"
          disabled={disabled}
          readOnly={disabled}
          className={`form-input ${soft ? 'is-soft' : ''} ${disabled ? 'is-disabled' : ''} ${
            error ? 'is-error' : ''
          }`}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
        />
      </div>
      <FieldError message={error} />
      <FieldHelper message={helper} />
    </div>
  );
}

export function CustomSelect({
  id,
  value,
  onChange,
  options,
  error = false,
  soft = false,
  compact = false,
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`custom-select-wrap ${compact ? 'is-compact' : ''}`}
    >
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`custom-select-trigger ${compact ? 'is-compact' : ''} ${
          soft ? 'is-soft' : ''
        } ${error ? 'is-error' : ''} ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="custom-select-value">{value}</span>
        <ChevronDown
          size={compact ? 15 : 16}
          className={`custom-select-chevron ${open ? 'is-open' : ''}`}
        />
      </button>

      {open && (
        <ul className="custom-select-menu" role="listbox">
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <li key={opt} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className={`custom-select-option ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                >
                  <span>{opt}</span>
                  {selected && <Check size={14} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SelectInput({
  id,
  label,
  required,
  value,
  onChange,
  options,
  error,
  soft = false,
}) {
  return (
    <div className="form-field">
      {label && <FieldLabel label={label} required={required} htmlFor={id} />}
      <CustomSelect
        id={id}
        value={value}
        onChange={onChange}
        options={options}
        error={Boolean(error)}
        soft={soft}
        ariaLabel={label}
      />
      <FieldError message={error} />
    </div>
  );
}

export function DateInput({ id, label, required, value, onChange, error, min, variant = 'start' }) {
  const displayValue = value ? formatDateSlash(value) : '';
  const Icon = variant === 'end' ? CalendarX2 : Calendar;
  return (
    <div className="form-field" style={{ marginBottom: 0 }}>
      {label && <FieldLabel label={label} required={required} htmlFor={id} />}
      <div className="date-input-trigger">
        <div className="form-control-wrap">
          <span className="form-icon-left">
            <Icon size={16} />
          </span>
          <input
            type="text"
            readOnly
            tabIndex={-1}
            className={`form-input has-left-icon ${error ? 'is-error' : ''}`}
            value={displayValue}
            placeholder="mm/dd/yyyy"
          />
          <input
            id={id}
            type="date"
            min={min}
            className="date-native-overlay"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onClick={(e) => {
              if (typeof e.currentTarget.showPicker === 'function') {
                try {
                  e.currentTarget.showPicker();
                } catch {
                  // ignore if browser blocks programmatic showPicker
                }
              }
            }}
            aria-label={label}
          />
        </div>
      </div>
      <FieldError message={error} />
    </div>
  );
}

export function CurrencyInput({
  id,
  label,
  required,
  value,
  onChange,
  placeholder = 'Masukkan pagu (Rp)',
  error,
}) {
  const displayValue =
    value === '' || value === null || value === undefined ? '' : formatRupiah(value);

  const handleChange = (e) => {
    const parsed = parseRupiahInput(e.target.value);
    onChange(parsed);
  };

  return (
    <div className="form-field" style={{ marginBottom: 0 }}>
      {label && <FieldLabel label={label} required={required} htmlFor={id} />}
      <div className="form-control-wrap">
        <span className="form-icon-left is-green">
          <Banknote size={17} />
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          className={`form-input is-soft has-left-icon ${error ? 'is-error' : ''}`}
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
        />
      </div>
      <FieldError message={error} />
    </div>
  );
}
