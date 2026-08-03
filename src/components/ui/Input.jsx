function Input({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder = "",
  error = "",
  helperText = "",
  icon = null,
  required = false,
  disabled = false,
  className = "",
  ...props
}) {
  const inputClasses = [
    "ui-field",
    error ? "ui-field-error" : "",
    disabled ? "ui-field-disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={inputClasses}>
      {label && (
        <span className="ui-field-label">
          {label}

          {required && (
            <span className="ui-field-required">
              *
            </span>
          )}
        </span>
      )}

      <div className="ui-input-wrapper">
        {icon && (
          <span className="ui-input-icon">
            {icon}
          </span>
        )}

        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={
            icon
              ? "ui-input has-icon"
              : "ui-input"
          }
          {...props}
        />
      </div>

      {error ? (
        <span className="ui-field-message error">
          {error}
        </span>
      ) : (
        helperText && (
          <span className="ui-field-message">
            {helperText}
          </span>
        )
      )}
    </label>
  );
}

export default Input;