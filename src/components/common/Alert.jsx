import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import './Alert.css';

/**
 * Reusable feedback banner for success or validation summary alerts.
 */
export function Alert({ variant = 'success', title, message, onClose }) {
  const Icon = variant === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div className={`alert alert--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <div className="alert__content">
        <Icon size={18} className="alert__icon" aria-hidden="true" />
        <div>
          {title && <p className="alert__title">{title}</p>}
          {message && <p className="alert__message">{message}</p>}
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          className="alert__close"
          onClick={onClose}
          aria-label="Dismiss message"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
