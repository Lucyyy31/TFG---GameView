import "../styles/popup.css";

export default function Popup({
  open,
  title,
  message,
  icon = "info",
  buttonText = "Aceptar",
  type = "info",
  size = "normal",
  onClose,
  children,
}) {
  if (!open) return null;
  console.log("SIZE:", size);
  return (
    <div className="popup-overlay">
      <div className={`popup-card popup-${type} popup-${size}`}>
        <div className="popup-header">
          <span className="material-symbols-outlined popup-icon">{icon}</span>

          {title && <h3>{title}</h3>}
        </div>

        {children ? (
          <div className="popup-content">{children}</div>
        ) : (
          <p className="popup-message">{message}</p>
        )}

        <div className="popup-buttons">
          <button className="popup-btn" onClick={onClose}>
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
