import './FormField.css';

/**
 * Reusable controlled select dropdown with label and validation feedback.
 */
export function Select({
  id,
  name,
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  required = false,
  error = '',
  ...props
}) {
  const selectId = id || name;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={selectId} className="form-field__label">
          {label}
          {required && (
            <span className="form-field__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={`form-field__control ${error ? 'form-field__control--error' : ''}`.trim()}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const optValue = typeof option === 'string' ? option : option.value;
          const optLabel = typeof option === 'string' ? option : option.label;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="form-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
