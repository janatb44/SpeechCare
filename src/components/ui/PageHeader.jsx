function PageHeader({
  eyebrow = "",
  title,
  description = "",
  actions = null,
  className = "",
}) {
  const classes = [
    "ui-page-header",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={classes}>
      <div>
        {eyebrow && (
          <span className="ui-page-header-eyebrow">
            {eyebrow}
          </span>
        )}

        <h1>{title}</h1>

        {description && (
          <p>{description}</p>
        )}
      </div>

      {actions && (
        <div className="ui-page-header-actions">
          {actions}
        </div>
      )}
    </header>
  );
}

export default PageHeader;