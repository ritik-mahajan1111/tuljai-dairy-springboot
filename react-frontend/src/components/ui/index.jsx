import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaEye, FaEyeSlash, FaSearch, FaTimes } from "react-icons/fa";
import { avatarStyle, initials } from "../../utils/format";

export { default as Select } from "./Select";

// ---------------------------------------------------------
// Button
// ---------------------------------------------------------
export const Button = ({
  variant = "outline",
  size,
  block,
  icon,
  loading,
  children,
  className = "",
  type = "button",
  ...props
}) => (
  <button
    type={type}
    className={`btn btn-${variant} ${size ? `btn-${size}` : ""} ${block ? "btn-block" : ""} ${
      !children ? "btn-icon" : ""
    } ${className}`}
    disabled={loading || props.disabled}
    {...props}
  >
    {loading ? <span className="spinner" /> : icon}
    {children}
  </button>
);

// ---------------------------------------------------------
// Form fields
// ---------------------------------------------------------
export const Field = ({ label, required, hint, children, className = "", htmlFor }) => (
  <div className={`field ${className}`}>
    {label && (
      <label className="label" htmlFor={htmlFor}>
        {label}
        {required && <span className="req">*</span>}
      </label>
    )}
    {children}
    {hint && <span className="hint">{hint}</span>}
  </div>
);

export const Input = ({ icon, suffix, className = "", ...props }) => (
  <div className={`input-wrap ${icon ? "has-icon" : ""} ${suffix ? "has-suffix" : ""}`}>
    {icon && <span className="input-icon">{icon}</span>}
    <input className={`input ${className}`} {...props} />
    {suffix && <span className="input-suffix">{suffix}</span>}
  </div>
);

export const PasswordInput = ({ icon, ...props }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className={`input-wrap ${icon ? "has-icon" : ""} has-suffix`}>
      {icon && <span className="input-icon">{icon}</span>}
      <input className="input" type={visible ? "text" : "password"} {...props} />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {visible ? <FaEyeSlash /> : <FaEye />}
      </button>
    </div>
  );
};

export const TextArea = (props) => <textarea className="textarea" rows={3} {...props} />;

// ---------------------------------------------------------
// Segmented control (radio buttons as pills)
// ---------------------------------------------------------
export const Segmented = ({ value, onChange, options, tone }) => (
  <div className={`segmented ${tone ? `tone-${tone}` : ""}`} role="radiogroup">
    {options.map((option) => (
      <button
        type="button"
        role="radio"
        aria-checked={value === option.value}
        key={option.value}
        className={value === option.value ? "active" : ""}
        onClick={() => onChange(option.value)}
      >
        {option.icon}
        {option.label}
      </button>
    ))}
  </div>
);

// ---------------------------------------------------------
// Search box
// ---------------------------------------------------------
export const SearchBox = ({ value, onChange, placeholder }) => (
  <div className="search">
    <FaSearch />
    <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    {value && (
      <button type="button" className="clear" onClick={() => onChange("")} aria-label="Clear search">
        <FaTimes size={11} />
      </button>
    )}
  </div>
);

// ---------------------------------------------------------
// Display helpers
// ---------------------------------------------------------
export const Avatar = ({ name, size }) => (
  <div className={`avatar ${size ? `avatar-${size}` : ""}`} style={avatarStyle(name)}>
    {initials(name)}
  </div>
);

export const Badge = ({ tone, children, dot }) => (
  <span className={`badge ${tone || ""}`}>
    {dot && <span className="dot" />}
    {children}
  </span>
);

export const StatCard = ({ label, value, sub, icon, color = "blue" }) => (
  <div className={`stat ${color}`}>
    <div className="stat-top">
      <div className="stat-icon">{icon}</div>
    </div>
    <div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub mt-1">{sub}</div>}
    </div>
  </div>
);

export const CardTitle = ({ icon, tone, title, subtitle }) => (
  <div className="card-title">
    {icon && <div className={`icon-chip ${tone || ""}`}>{icon}</div>}
    <div>
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
    </div>
  </div>
);

export const EmptyState = ({ icon, title, text, action }) => (
  <div className="empty">
    <div className="empty-icon">{icon}</div>
    <h4>{title}</h4>
    {text && <p>{text}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const PageLoader = ({ text }) => (
  <div className="page-loader">
    <span className="spinner spinner-lg" />
    <span>{text}</span>
  </div>
);

export const PageHeader = ({ title, subtitle, actions, back }) => (
  <div className="page-header">
    <div className="row">
      {back}
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="row">{actions}</div>}
  </div>
);

// ---------------------------------------------------------
// Modal
// ---------------------------------------------------------
export const Modal = ({ open, onClose, title, icon, tone, children, footer, size }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`modal ${size === "sm" ? "modal-sm" : ""}`} role="dialog" aria-modal="true">
        {title && (
          <div className="modal-header">
            <CardTitle icon={icon} tone={tone} title={title} />
            <Button variant="ghost" size="sm" icon={<FaTimes />} onClick={onClose} aria-label="Close" />
          </div>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};
