import "../styles/perfil.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Popup from "../componentes/Popup";

export default function Perfil() {
  const navigate = useNavigate();
  const [user] = useState(() => {
    const stored = localStorage.getItem("usuario");
    return stored ? JSON.parse(stored) : null;
  });
  const [exerciseStats, setExerciseStats] = useState(null);

  const [openModal, setOpenModal] = useState(false);
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState(null);

  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [popup, setPopup] = useState({
    open: false,
    title: "",
    message: "",
    type: "info",
  });
  const [errors, setErrors] = useState({
    password: "",
    repeat: "",
  });

  const handleLogout = () => {
    localStorage.removeItem("usuario");
    navigate("/login");
  };

  // ---------------- LOAD DATA ----------------
  useEffect(() => {
    if (!user?.id_usuario) return;

    const load = async () => {
      try {
        const u = await fetch(`/api/user/${user.id_usuario}`);
        const uData = await u.json();

        const s = await fetch(`/api/user-stats/${user.id_usuario}`);
        const sData = await s.json();

        if (uData.success) setUserData(uData.user);
        setStats(sData);
      } catch (err) {
        console.error(err);
      }
      const e = await fetch(`/api/user-exercise-stats/${user.id_usuario}`);
      const eData = await e.json();

      setExerciseStats(eData);
    };

    load();
  }, [user?.id_usuario]);
  // ---------------- FORMAT DATE ----------------
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("es-ES");
  };

  // ---------------- VALIDATIONS ----------------
  const validations = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
  };

  // ---------------- CHANGE PASSWORD ----------------
  const handleChangePassword = async () => {
    const newErrors = {
      password: "",
      repeat: "",
    };

    let valid = true;

    if (!password.trim()) {
      newErrors.password = "Debes introducir una contraseña";
      valid = false;
    }

    if (!repeat.trim()) {
      newErrors.repeat = "Debes repetir la contraseña";
      valid = false;
    }

    if (
      password &&
      (!validations.length || !validations.uppercase || !validations.number)
    ) {
      newErrors.password = "La contraseña no cumple los requisitos";
      valid = false;
    }

    if (password && repeat && password !== repeat) {
      newErrors.repeat = "Las contraseñas no coinciden";
      valid = false;
    }

    setErrors(newErrors);

    if (!valid) return;

    try {
      const res = await fetch("/api/reset-password}", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userData.email,
          password,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setOpenModal(false);

        setPassword("");
        setRepeat("");

        setPopup({
          open: true,
          title: "Contraseña actualizada",
          message: "La contraseña se ha cambiado correctamente",
          type: "success",
        });
      } else {
        setPopup({
          open: true,
          title: "Error",
          message: data.message,
          type: "error",
        });
      }
    } catch {
      setPopup({
        open: true,
        title: "Error de conexión",
        message: "No se pudo conectar con el servidor",
        type: "error",
      });
    }
  };

  return (
    <>
      <div className="profile-root">
        <div className="layout">
          <main className="profile-main">
            {/* PROFILE CARD */}
            <section className="profile-card">
              <div className="profile-bg" />

              <div className="profile-content">
                {/* AVATAR */}
                <div className="profile-avatar-wrapper">
                  <img
                    className="profile-avatar"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBvXPmEWonCn__yvrfFKF3OTEhBQs7WsLohTODm8pCO0VCKjZfTqRSorZhZB6W2mv2soU-ZlnGK7508QfbiT_vResMlyncgtnOZCwemKUQuMeueL4ZxphFrk_1GAhfseIHW67mvyVBjRCyTMR5sz92Se4dYPA_YM68TU2zPBCsWxfcfd-MhGUi8UM7oX8I40d9boM6TmxHe5yY5mJ0rvlqi4PwBqddjYH5sDV0rHWHWOB15TIlkAWCFWt4ulpLxVLA4y6shIAr9b"
                    alt="profile"
                  />

                  <button className="avatar-edit">✎</button>
                </div>

                {/* INFO */}
                <div className="profile-info">
                  <h1>{userData?.nombre}</h1>
                  <p>{userData?.email}</p>
                  <span className="badge">
                    {userData?.fecha_creacion &&
                      formatDate(userData.fecha_creacion)}
                  </span>
                </div>

                {/* ACTIONS */}
                <div className="profile-actions">
                  <button
                    className="btn-primary"
                    onClick={() => setOpenModal(true)}
                  >
                    Cambiar contraseña
                  </button>
                </div>
              </div>
            </section>

            {/* STATS */}
            <section className="profile-stats-section">
              <h2>Formaciones</h2>
              <div className="profile-stats">
                <div className="stat-card">
                  <h2>{stats?.total_formaciones || 0}</h2>
                  <p>Formaciones creadas</p>
                </div>

                <div className="stat-card">
                  <h2>{stats?.top_tipo || "-"}</h2>
                  <p>Tipo más usado</p>
                </div>
              </div>
            </section>

            <section className="profile-stats-section">
              <h2>Ejercicios</h2>
              <div className="profile-stats">
                <div className="stat-card">
                  <h2>{exerciseStats?.total_ejercicios || 0}</h2>
                  <p>Ejercicios creados</p>
                </div>

                <div className="stat-card">
                  <h2>{exerciseStats?.top_tipo || "-"}</h2>
                  <p>Tipo más usado</p>
                </div>
              </div>
            </section>

            {/* LOGOUT */}
            <section className="profile-footer">
              <button className="logout-btn" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </section>
          </main>
        </div>
      </div>

      {/* ================= MODAL ================= */}
      {openModal && (
        <div
          className="modal-overlay-tactical"
          onClick={() => setOpenModal(false)}
        >
          <div className="modal-tactical" onClick={(e) => e.stopPropagation()}>
            {/* HEADER */}
            <div className="modal-header-tactical">
              <span className="material-symbols-outlined icon">lock_reset</span>

              <div>
                <h2>Cambiar Contraseña</h2>
                <p>
                  Introduce tu nueva clave de acceso para asegurar tu cuenta.
                </p>
              </div>
            </div>

            {/* INPUTS */}
            <div className="modal-body-tactical">
              {/* PASSWORD */}
              <div className="field-group">
                <label>Nueva contraseña</label>

                <div
                  className={`input-wrapper ${errors.password ? "error" : ""}`}
                >
                  <span className="material-symbols-outlined">key</span>

                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: "" }));
                      }
                    }}
                  />

                  {/* 👁 ICON BUTTON */}
                  <button
                    type="button"
                    className="eye-toggle"
                    onClick={() => setShowPass(!showPass)}
                  >
                    <span className="material-symbols-outlined">
                      {showPass ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>

                {errors.password && (
                  <span className="error-text">{errors.password}</span>
                )}
              </div>

              {/* REPEAT */}
              <div className="field-group">
                <label>Repetir contraseña</label>

                <div
                  className={`input-wrapper ${errors.repeat ? "error" : ""}`}
                >
                  <span className="material-symbols-outlined">
                    verified_user
                  </span>

                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••••"
                    value={repeat}
                    onChange={(e) => {
                      setRepeat(e.target.value);
                      if (errors.repeat) {
                        setErrors((prev) => ({ ...prev, repeat: "" }));
                      }
                    }}
                  />

                  {/* 👁 ICON BUTTON */}
                  <button
                    type="button"
                    className="eye-toggle"
                    onClick={() => setShowPass(!showPass)}
                  >
                    <span className="material-symbols-outlined">
                      {showPass ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>

                {errors.repeat && (
                  <span className="error-text">{errors.repeat}</span>
                )}
              </div>

              {/* INFO BOX */}
              <div className="info-box">
                <span className="material-symbols-outlined">info</span>
                <p>
                  La contraseña debe contener al menos 8 caracteres, una
                  mayúscula y un número.
                </p>
              </div>
            </div>

            {/* VALIDATIONS */}
            <div className="rules">
              <p className={validations.length ? "ok" : ""}>
                {validations.length ? "✔" : "✖"} 8 caracteres mínimo
              </p>
              <p className={validations.uppercase ? "ok" : ""}>
                {validations.uppercase ? "✔" : "✖"} Una mayúscula
              </p>
              <p className={validations.number ? "ok" : ""}>
                {validations.number ? "✔" : "✖"} Un número
              </p>
            </div>

            {/* ACTIONS */}
            <div className="modal-actions-tactical">
              <button
                className="cancel"
                onClick={() => {
                  setOpenModal(false);
                  setPassword("");
                  setRepeat("");
                  setErrors({ password: "", repeat: "" });
                }}
              >
                Cancelar
              </button>

              <button className="confirm" onClick={handleChangePassword}>
                Confirmar
              </button>
            </div>

            {/* DECOR */}
            <div className="decor-icon">
              <span className="material-symbols-outlined">security</span>
            </div>
          </div>
        </div>
      )}
      <Popup
        open={popup.open}
        title={popup.title}
        message={popup.message}
        type={popup.type}
        onClose={() =>
          setPopup({
            open: false,
            title: "",
            message: "",
            type: "info",
          })
        }
      />
    </>
  );
}
