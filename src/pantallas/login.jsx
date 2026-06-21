import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import logo from "../imagenes/logoTFG-sinFondo.png";
import { useState } from "react";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const API_URL = "http://localhost:8000";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [popup, setPopup] = useState({
    open: false,
    message: "",
  });

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("usuario", JSON.stringify(data));

        navigate("/dashboard");
      } else {
        setPopup({
          open: true,
          message: "Correo o contraseña incorrectos",
        });
      }
    } catch {
      setPopup({
        open: true,
        message: "Error de conexión con el servidor",
      });
    }
  };

  return (
    <div className="login-page">
      <main className="login-main">
        <div className="login-card">
          {/* HEADER */}
          <div className="login-header">
            <img src={logo} alt="logo" className="login-logo" />

            <h1>
              GameView <span>Football</span>
            </h1>
          </div>

          {/* FORM */}
          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <label>Email</label>
              <div className="input-box">
                <span className="material-symbols-outlined">mail</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="coach@gameview.com"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>

              <div className="input-box password-box">
                <span className="material-symbols-outlined">lock</span>

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="toggle-password"
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>

              {/* BOTÓN REGLAS */}
              <button
                type="button"
                className="password-rules-btn"
                onClick={() => setShowRules(!showRules)}
              >
                Requisitos de contraseña
              </button>

              {/* LISTA REGLAS */}
              {showRules && (
                <ul className="password-rules">
                  <li>✔ Mínimo 8 caracteres</li>
                  <li>✔ Una mayúscula</li>
                  <li>✔ Un número</li>
                  <li>✔ Un símbolo</li>
                </ul>
              )}
            </div>

            <div className="login-options">
              <label className="remember">
                <input type="checkbox" />
                Recordar contraseña
              </label>

              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/recuperarPassword");
                }}
              >
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <button className="login-btn">
              INICIAR SESIÓN
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>

          {/* FOOTER */}
          <div className="login-footer">
            <p>¿Aún no tienes una cuenta?</p>
            <button
              className="register-btn"
              onClick={() => navigate("/registro")}
            >
              Registrarse ahora
            </button>
          </div>
        </div>
      </main>
      {popup.open && (
        <div className="popup-overlay">
          <div className="popup">
            <p>{popup.message}</p>

            <button
              onClick={() =>
                setPopup({
                  open: false,
                  message: "",
                })
              }
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
