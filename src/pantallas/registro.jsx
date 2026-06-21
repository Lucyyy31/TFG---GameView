import { useNavigate } from "react-router-dom";
import "../styles/registro.css";
import { useState } from "react";
import logo from "../imagenes/logoTFG-sinFondo.png";

export default function Registro() {
  const navigate = useNavigate();

  const [role, setRole] = useState("coach");

  const [showPassword, setShowPassword] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const [popup, setPopup] = useState({
    open: false,
    message: "",
    success: false,
  });

  const API_URL = "http://localhost:8000";

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const validations = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validName = nombre.trim().split(" ").length >= 2;

    if (!validName) {
      setPopup({
        open: true,
        message: "Debe introducir nombre y al menos un apellido",
      });
      return;
    }

    if (
      !validations.length ||
      !validations.uppercase ||
      !validations.number ||
      !validations.symbol
    ) {
      setPopup({
        open: true,
        message: "La contraseña no cumple los requisitos",
      });
      return;
    }

    if (password !== confirmPassword) {
      setPopup({
        open: true,
        message: "Las contraseñas no coinciden",
      });
      return;
    }

    const roleMap = {
      coach: "Entrenador",
      analyst: "Analista",
      student: "Estudiante",
    };

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre,
          email,
          password,
          rol: roleMap[role],
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPopup({
          open: true,
          message: "Usuario registrado correctamente",
          success: true,
        });
      } else {
        setPopup({
          open: true,
          message: data.message,
        });
      }
    } catch {
      setPopup({
        open: true,
        message: "Error al conectar con el servidor",
      });
    }
  };

  return (
    <div className="registro-page">
      <div className="registro-bg">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDBPm5zi1r6l76EPCyInlj8PlviibOPO2rELN4_WPvEGo0RcdM6fpKuT3N9bmJ_QaU8IiYCPqqJzewneA5fyTsoyiKAF6pwxE0GbxaFWHCrs_cCLcesw3EvoeJ2swdS1fvKoamp11fjj5_eLxgWCAmpfi4gNYHQDLMBy61n5sw-qFmrXSoq_wJR7BNPUk5lAcq85Ne7Ub8e8evmlmw2uwoUNUdb__620VNTJKjtBthQrjaDXna82ib62REAkV9BTyaboa-rDxQr3Zrm"
          alt="bg"
        />
        <div className="overlay"></div>
      </div>

      <main className="registro-main">
        <div className="registro-card">
          {/* HEADER */}
          <div className="registro-header">
            <img src={logo} alt="logo" className="login-logo" />
            <h1>
              GAMEVIEW <span>FOOTBALL</span>
            </h1>
            <h3>Registro de Usuario</h3>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="registro-form">
            <div className="input-group">
              <label>Nombre Completo</label>
              <div className="input-box">
                <span className="material-symbols-outlined">person</span>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre y apellidos"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Correo Electrónico</label>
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
              <label>Rol en el equipo</label>
              <div className="role-selector">
                {["coach", "analyst", "student"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`role-btn ${role === r ? "active" : ""}`}
                    onClick={() => setRole(r)}
                  >
                    {r === "coach" && "Entrenador"}
                    {r === "analyst" && "Analista"}
                    {r === "student" && "Estudiante"}
                  </button>
                ))}
              </div>
            </div>

            {/* PASSWORD */}
            <div className="password-row">
              <div className="input-group">
                <label>Contraseña</label>

                <div className="input-box">
                  <span className="material-symbols-outlined">lock</span>

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />

                  {/* 👁 VISIBILIDAD */}
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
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
                  Ver requisitos
                </button>

                {/* REGLAS */}
                {showRules && (
                  <ul className="password-rules">
                    <li
                      style={{
                        color: validations.length ? "#22c55e" : "#ef4444",
                      }}
                    >
                      {validations.length ? "✔" : "✖"} Mínimo 8 caracteres
                    </li>

                    <li
                      style={{
                        color: validations.uppercase ? "#22c55e" : "#ef4444",
                      }}
                    >
                      {validations.uppercase ? "✔" : "✖"} Una mayúscula
                    </li>

                    <li
                      style={{
                        color: validations.number ? "#22c55e" : "#ef4444",
                      }}
                    >
                      {validations.number ? "✔" : "✖"} Un número
                    </li>

                    <li
                      style={{
                        color: validations.symbol ? "#22c55e" : "#ef4444",
                      }}
                    >
                      {validations.symbol ? "✔" : "✖"} Un símbolo
                    </li>
                  </ul>
                )}
              </div>

              <div className="input-group">
                <label>Confirmar</label>
                <div className="input-box">
                  <span className="material-symbols-outlined">lock_reset</span>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                  />

                  {/* 👁 VISIBILIDAD */}
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <button className="registro-btn">
              CREAR CUENTA
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>

          <div className="registro-footer">
            <p>¿Ya tienes una cuenta?</p>
            <button onClick={() => navigate("/login")}>Iniciar Sesión</button>
          </div>
        </div>
      </main>
      {popup.open && (
        <div className="popup-overlay">
          <div className="popup">
            <p>{popup.message}</p>

            <button
              onClick={() => {
                const success = popup.success;

                setPopup({
                  open: false,
                  message: "",
                  success: false,
                });

                if (success) {
                  navigate("/login");
                }
              }}
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
