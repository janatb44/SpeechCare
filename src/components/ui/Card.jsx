function Card({
  children,
  variant = "default",
  padding = "medium",
  interactive = false,
  className = "",
  ...props
}) {
  const cardClasses = [
    "ui-card",
    `ui-card-${variant}`,
    `ui-card-padding-${padding}`,
    interactive ? "ui-card-interactive" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={cardClasses}
      {...props}
    >
      {children}
    </section>
  );
}

export default Card;