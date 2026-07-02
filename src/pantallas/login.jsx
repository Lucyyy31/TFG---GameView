import { useNavigate } from "react-router-dom";
import "../styles/login.css";
import logo from "../imagenes/logoTFG-sinFondo.png";
import { useState } from "react";
import Popup from "../componentes/Popup";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [popup, setPopup] = useState({
    open: false,
    message: "",
  });

  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const validateForm = () => {
    const newErrors = {
      email: "",
      password: "",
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
    }

    setErrors(newErrors);

    return isValid;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    try {
      const response = await fetch("/api/login", {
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
        localStorage.setItem("id_usuario", data.id_usuario);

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
          <form onSubmit={handleLogin} className="login-form" noValidate>
            <div className="input-group">
              <label>Email</label>

              <div className={`input-box ${errors.email ? "input-error" : ""}`}>
                <span className="material-symbols-outlined">mail</span>

                <input
                  type="email"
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
                  placeholder="coach@gameview.com"
                />
              </div>

              {errors.email && (
                <span className="field-error">{errors.email}</span>
              )}
            </div>

            <div className="input-group">
              <label>Password</label>

              <div
                className={`input-box password-box ${
                  errors.password ? "input-error" : ""
                }`}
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

              {errors.password && (
                <span className="field-error">{errors.password}</span>
              )}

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
      <Popup
        open={popup.open}
        title="Error de acceso"
        message={popup.message}
        icon="error"
        type="error"
        onClose={() =>
          setPopup({
            open: false,
            message: "",
          })
        }
      />
    </div>
  );
}
