import './FormField.css';

/**
 * Reusable controlled text/date/email/tel input with label and validation feedback.
 */
export function Input({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  readOnly = false,
  error = '',
  hint = '',
  ...props
}) {
  const inputId = id || name;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={inputId} className="form-field__label">
          {label}
          {required && (
            <span className="form-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`form-field__control ${readOnly ? 'form-field__control--readonly' : ''} ${
          error ? 'form-field__control--error' : ''
        }`.trim()}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="form-field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="form-field__hint">{hint}</p>
      )}
    </div>
  );
}
