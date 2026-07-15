import "../styles/perfil.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import Popup from "../componentes/Popup";

export default function Perfil() {
  const navigate = useNavigate();
  const [user] = useState(() => {
    const stored = localStorage.getItem("usuario");
    return stored ? JSON.parse(stored) : null;
  });
  const [openModal, setOpenModal] = useState(false);
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState(null);

  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [avatar, setAvatar] = useState(null);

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
  const fileInputRef = useRef(null);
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
        setAvatar(
          uData.user.imagen
            ? `http://localhost:8000${uData.user.imagen.replace(/\\/g, "/")}`
            : null,
        );
        setStats(sData);
      } catch (err) {
        console.error(err);
      }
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
  const handleUploadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/user/${userData.id_usuario}/image`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        const imageUrl = `http://localhost:8000${data.image.replace(/\\/g, "/")}?t=${Date.now()}`;

        setAvatar(imageUrl);

        setUserData((prev) => ({
          ...prev,
          imagen: data.image,
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <>
      <div className="profile-root">
        <div className="layout">
          <main className="profile-main">
            {/* ================= HEADER ================= */}

            <section className="dashboard-header">
              <div className="profile-card">
                <div className="profile-bg"></div>

                <div className="profile-content">
                  <div className="profile-avatar-wrapper">
                    <img
                      className="profile-avatar"
                      src={
                        avatar
                          ? avatar
                          : "https://ui-avatars.com/api/?name=User&background=2f7f33&color=fff"
                      }
                    />

                    <button
                      className="avatar-edit"
                      onClick={() => fileInputRef.current.click()}
                    >
                      <span className="material-symbols-outlined">
                        photo_camera
                      </span>
                    </button>

                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      style={{ display: "none" }}
                      onChange={handleUploadImage}
                    />
                  </div>

                  <div className="profile-info">
                    <h1>{userData?.nombre}</h1>

                    <p>{userData?.email}</p>

                    <span className="member-date">
                      Miembro desde{" "}
                      {userData?.fecha_creacion &&
                        formatDate(userData.fecha_creacion)}
                    </span>
                  </div>

                  <div className="profile-actions">
                    <button
                      className="btn-primary"
                      onClick={() => setOpenModal(true)}
                    >
                      Cambiar contraseña
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* ================= RESUMEN ================= */}

            <section className="dashboard-section">
              <h2>Resumen general</h2>

              <div className="summary-grid">
                <div className="summary-card">
                  <span className="material-symbols-outlined">
                    sports_soccer
                  </span>

                  <h2>{stats?.formaciones.total || 0}</h2>

                  <p>Formaciones</p>
                </div>

                <div className="summary-card">
                  <span className="material-symbols-outlined">
                    fitness_center
                  </span>

                  <h2>{stats?.ejercicios.total || 0}</h2>

                  <p>Ejercicios</p>
                </div>

                <div className="summary-card">
                  <span className="material-symbols-outlined">tactic</span>

                  <h2>{stats?.jugadas.total || 0}</h2>

                  <p>Jugadas</p>
                </div>

                <div className="summary-card">
                  <span className="material-symbols-outlined">movie</span>

                  <h2>{stats?.videos.total || 0}</h2>

                  <p>Vídeos</p>
                </div>

                <div className="summary-card">
                  <span className="material-symbols-outlined">analytics</span>

                  <h2>
                    {(stats?.formaciones.total || 0) +
                      (stats?.ejercicios.total || 0) +
                      (stats?.jugadas.total || 0) +
                      (stats?.videos.total || 0)}
                  </h2>

                  <p>Total recursos creados</p>
                </div>
              </div>
            </section>

            {/* ================= DETALLES ================= */}

            <section className="dashboard-section">
              <h2>Estadísticas detalladas</h2>

              <div className="detail-grid">
                <div className="detail-card">
                  <h3>
                    <span className="material-symbols-outlined">
                      sports_soccer
                    </span>
                    Formaciones
                  </h3>

                  <div className="detail-value">
                    <span>{stats?.formaciones.total || 0}</span>

                    <p>Formaciones creadas</p>
                  </div>

                  <div className="detail-divider"></div>

                  <div className="detail-value">
                    <span>{stats?.formaciones.top_tipo || "-"}</span>

                    <p>Tipo favorito</p>
                  </div>
                </div>

                <div className="detail-card">
                  <h3>
                    <span className="material-symbols-outlined">
                      fitness_center
                    </span>
                    Ejercicios
                  </h3>

                  <div className="detail-value">
                    <span>{stats?.ejercicios.total || 0}</span>

                    <p>Ejercicios creados</p>
                  </div>

                  <div className="detail-divider"></div>

                  <div className="detail-value">
                    <span>{stats?.ejercicios.top_tipo || "-"}</span>

                    <p>Tipo favorito</p>
                  </div>
                </div>

                <div className="detail-card">
                  <h3>
                    <span className="material-symbols-outlined">tactic</span>
                    Jugadas
                  </h3>

                  <div className="detail-value">
                    <span>{stats?.jugadas.total || 0}</span>

                    <p>Jugadas creadas</p>
                  </div>

                  <div className="detail-divider"></div>

                  <div className="detail-value">
                    <span>{stats?.jugadas.top_tipo || "-"}</span>

                    <p>Tipo favorito</p>
                  </div>
                </div>

                <div className="detail-card">
                  <h3>
                    <span className="material-symbols-outlined">movie</span>
                    Vídeos
                  </h3>

                  <div className="detail-value">
                    <span>{stats?.videos.total || 0}</span>

                    <p>Vídeos analizados</p>
                  </div>

                  <div className="detail-divider"></div>

                  <div className="detail-value">
                    <span>{stats?.videos.top_tipo || "-"}</span>

                    <p>Tipo vídeo más frecuente</p>
                  </div>
                </div>
              </div>
            </section>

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
