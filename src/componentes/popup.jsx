import "../styles/popup.css";

export default function Popup({
  open,
  title,
  message,
  icon = "info",
  buttonText = "Aceptar",
  type = "info",
  onClose,
  children,
}) {
  if (!open) return null;

  return (
    <div className="popup-overlay">
      <div className={`popup-card popup-${type}`}>
        <div className="popup-header">
          <span className="material-symbols-outlined popup-icon">{icon}</span>

          {title && <h3>{title}</h3>}
        </div>

        <p className="popup-message">{message}</p>

        <div className="popup-buttons">
          {children}

          <button className="popup-btn" onClick={onClose}>
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
