function Button({
  children,
  type = "button",
  variant = "primary",
  size = "medium",
  icon = null,
  fullWidth = false,
  isLoading = false,
  disabled = false,
  className = "",
  ...props
}) {
  const buttonClasses = [
    "ui-button",
    `ui-button-${variant}`,
    `ui-button-${size}`,
    fullWidth ? "ui-button-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={buttonClasses}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="ui-button-spinner" />
      ) : (
        <>
          {icon && (
            <span className="ui-button-icon">
              {icon}
            </span>
          )}

          <span>{children}</span>
        </>
      )}
    </button>
  );
}

export default Button;