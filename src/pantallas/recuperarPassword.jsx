import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/recuperarPassword.css";
import logo from "../imagenes/logoTFG-sinFondo.png";
import Popup from "../componentes/Popup";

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

  const [errors, setErrors] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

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

  const validateForm = () => {
    const newErrors = {
      email: "",
      password: "",
      confirmPassword: "",
    };

    let isValid = true;

    // EMAIL
    if (!email.trim()) {
      newErrors.email = "Debes introducir un correo electrónico";
      isValid = false;
    } else if (!email.includes("@")) {
      newErrors.email = "El correo electrónico no es válido";
      isValid = false;
    }

    // PASSWORD
    if (!password.trim()) {
      newErrors.password = "Debes introducir una contraseña";
      isValid = false;
    } else if (!allValid) {
      newErrors.password = "La contraseña no cumple los requisitos";
      isValid = false;
    }

    // CONFIRM PASSWORD
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Debes repetir la contraseña";
      isValid = false;
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
      isValid = false;
    }

    setErrors(newErrors);

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const res = await fetch("/api/reset-password", {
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
          {/* CARD */}
          <div className="recovery-card">
            {/* LOGO */}
            <div className="recovery-logo">
              <img src={logo} alt="logo" className="login-logo" />

              <h1>
                GameView <span>Football</span>
              </h1>
            </div>
            <div className="card-header">
              <h2>Recuperar Contraseña</h2>
              <p>Introduce tu correo electrónico y actualiza tu contraseña</p>
            </div>

            <form onSubmit={handleSubmit} className="recovery-form">
              {/* EMAIL */}
              <div className="input-group">
                <label>Correo Electrónico</label>

                <div
                  className={`input-box ${errors.email ? "input-error" : ""}`}
                >
                  <span className="material-symbols-outlined">mail</span>

                  <input
                    type="text"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);

                      if (errors.email) {
                        setErrors((prev) => ({
                          ...prev,
                          email: "",
                        }));
                      }
                    }}
                  />
                </div>

                {errors.email && (
                  <span className="field-error">{errors.email}</span>
                )}
              </div>

              {/* PASSWORD */}
              <div className="input-group">
                <label>Nueva Contraseña</label>

                <div
                  className={`input-box ${errors.password ? "input-error" : ""}`}
                >
                  <span className="material-symbols-outlined">lock</span>

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);

                      if (errors.password) {
                        setErrors((prev) => ({
                          ...prev,
                          password: "",
                        }));
                      }
                    }}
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

                {errors.password && (
                  <span className="field-error">{errors.password}</span>
                )}
              </div>

              {/* REPEAT PASSWORD */}
              <div className="input-group">
                <label>Repetir Nueva Contraseña</label>

                <div
                  className={`input-box ${
                    errors.confirmPassword ? "input-error" : ""
                  }`}
                >
                  <span className="material-symbols-outlined">lock_reset</span>

                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);

                      if (errors.confirmPassword) {
                        setErrors((prev) => ({
                          ...prev,
                          confirmPassword: "",
                        }));
                      }
                    }}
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

                {errors.confirmPassword && (
                  <span className="field-error">{errors.confirmPassword}</span>
                )}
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
            <Popup
              open={popup.open}
              title={popup.success ? "Contraseña actualizada" : "Error"}
              message={popup.message}
              icon={popup.success ? "check_circle" : "error"}
              type={popup.success ? "success" : "error"}
              onClose={() => {
                const ok = popup.success;

                setPopup({
                  open: false,
                  message: "",
                  success: false,
                });

                if (ok) {
                  navigate("/login");
                }
              }}
            />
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
    </div>
  );
}
