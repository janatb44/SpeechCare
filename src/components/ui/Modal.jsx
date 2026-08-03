import { X } from "lucide-react";

function Modal({
  isOpen,
  title,
  eyebrow = "",
  description = "",
  children,
  footer = null,
  size = "medium",
  onClose,
  closeOnOverlay = true,
  className = "",
}) {
  if (!isOpen) {
    return null;
  }

  const modalClasses = [
    "ui-modal",
    `ui-modal-${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  function handleOverlayClick() {
    if (closeOnOverlay) {
      onClose?.();
    }
  }

  return (
    <div
      className="ui-modal-layer"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        className="ui-modal-overlay"
        aria-label="Close modal"
        onClick={handleOverlayClick}
      />

      <section className={modalClasses}>
        <header className="ui-modal-header">
          <div>
            {eyebrow && (
              <span className="ui-modal-eyebrow">
                {eyebrow}
              </span>
            )}

            <h2>{title}</h2>

            {description && (
              <p>{description}</p>
            )}
          </div>

          <button
            type="button"
            className="ui-modal-close"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </header>

        <div className="ui-modal-content">
          {children}
        </div>

        {footer && (
          <footer className="ui-modal-footer">
            {footer}
          </footer>
        )}
      </section>
    </div>
  );
}

export default Modal;