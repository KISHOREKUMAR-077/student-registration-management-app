import './FormField.css';

/**
 * Reusable controlled textarea with label and validation feedback.
 */
export function Textarea({
  id,
  name,
  label,
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  rows = 3,
  ...props
}) {
  const textareaId = id || name;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={textareaId} className="form-field__label">
          {label}
          {required && (
            <span className="form-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        className={`form-field__control form-field__textarea ${
          error ? 'form-field__control--error' : ''
        }`.trim()}
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="form-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
