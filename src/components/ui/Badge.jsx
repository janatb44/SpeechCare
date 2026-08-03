function Badge({
  children,
  variant = "neutral",
  size = "medium",
  dot = false,
  className = "",
}) {
  const badgeClasses = [
    "ui-badge",
    `ui-badge-${variant}`,
    `ui-badge-${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={badgeClasses}>
      {dot && (
        <span className="ui-badge-dot" />
      )}

      {children}
    </span>
  );
}

export default Badge;