import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/recuperarPassword.css";
import logo from "../imagenes/logoTFG-sinFondo.png";

export default function RecuperarPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [popup, setPopup] = useState({
    open: false,
    message: "",
    success: false,
  });
  const API_URL = "http://localhost:8000";

  const validations = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const allValid =
    validations.length &&
    validations.uppercase &&
    validations.number &&
    validations.symbol;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!allValid) {
      setPopup({
        open: true,
        message: "La contraseña no cumple los requisitos",
        success: false,
      });
      return;
    }

    if (password !== confirmPassword) {
      setPopup({
        open: true,
        message: "Las contraseñas no coinciden",
        success: false,
      });
      return;
    }

    try {
      const res = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      setPopup({
        open: true,
        message: data.message,
        success: data.success,
      });
    } catch {
      setPopup({
        open: true,
        message: "Error de conexión con el servidor",
        success: false,
      });
    }
  };

  return (
    <div className="recovery-page">
      {/* BACKGROUND */}
      <div className="bg-grid"></div>
      <div className="bg-blur top"></div>
      <div className="bg-blur bottom"></div>

      <main className="recovery-main">
        <div className="recovery-container">
          {/* LOGO */}
          <div className="recovery-logo">
            <img src={logo} alt="logo" className="login-logo" />

            <h1>
              GameView <span>Football</span>
            </h1>
          </div>

          {/* CARD */}
          <div className="recovery-card">
            <div className="card-header">
              <h2>Recuperar Contraseña</h2>
              <p>Introduce tu correo electrónico y actualiza tu contraseña</p>
            </div>

            <form onSubmit={handleSubmit} className="recovery-form">
              {/* EMAIL */}
              <div className="input-group">
                <label>Correo Electrónico</label>
                <div className="input-box">
                  <span className="material-symbols-outlined">mail</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="input-group">
                <label>Nueva Contraseña</label>
                <div className="input-box">
                  <span className="material-symbols-outlined">lock</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    👁
                  </button>
                </div>
              </div>

              {/* REPEAT PASSWORD */}
              <div className="input-group">
                <label>Repetir Nueva Contraseña</label>
                <div className="input-box">
                  <span className="material-symbols-outlined">lock_reset</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    👁
                  </button>
                </div>
              </div>
              {/* REGLAS */}
              <ul className="password-rules">
                <li style={{ color: validations.length ? "green" : "red" }}>
                  {validations.length ? "✔" : "✖"} Mínimo 8 caracteres
                </li>

                <li style={{ color: validations.uppercase ? "green" : "red" }}>
                  {validations.uppercase ? "✔" : "✖"} Una mayúscula
                </li>

                <li style={{ color: validations.number ? "green" : "red" }}>
                  {validations.number ? "✔" : "✖"} Un número
                </li>

                <li style={{ color: validations.symbol ? "green" : "red" }}>
                  {validations.symbol ? "✔" : "✖"} Un símbolo
                </li>
              </ul>

              {/* BUTTON */}
              <button className="recovery-btn">
                Confirmar
                <span className="material-symbols-outlined">check_circle</span>
              </button>
            </form>
            {popup.open && (
              <div className="popup-overlay">
                <div className="popup">
                  <p>{popup.message}</p>

                  <button
                    onClick={() => {
                      const ok = popup.success;

                      setPopup({ open: false, message: "", success: false });

                      if (ok) {
                        navigate("/login");
                      }
                    }}
                  >
                    Aceptar
                  </button>
                </div>
              </div>
            )}
            {/* BACK TO LOGIN */}
            <div className="back-login">
              <button onClick={() => navigate("/login")}>
                <span className="material-symbols-outlined">
                  keyboard_backspace
                </span>
                Volver al Inicio de Sesión
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="recovery-footer">
        <div>© 2026 GameView Football Analysis</div>

        <div className="footer-links">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Support</span>
        </div>

        <div className="status">
          <div className="dot"></div>
          <span>System Active</span>
        </div>
      </footer>
    </div>
  );
}
