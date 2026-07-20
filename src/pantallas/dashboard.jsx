import "../styles/dashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("usuario") || "null");
  const [nuevaTarea, setNuevaTarea] = useState("");
  const [editandoTarea, setEditandoTarea] = useState(null);
  const [textoEditar, setTextoEditar] = useState("");

  const [dashboardData, setDashboardData] = useState({
    resumen: {
      ejercicios: 0,
      videos: 0,
      analisis: 0,
      formaciones: 0,
    },

    ejerciciosRecientes: [],

    analisisRecientes: [],

    formacionesRecientes: [],

    tareas: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/dashboard/${user.id_usuario}`);

        if (!res.ok) {
          throw new Error("Error cargando dashboard");
        }

        const data = await res.json();
        console.log(data);
        setDashboardData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id_usuario) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user.id_usuario]);

  const obtenerSaludo = () => {
    const hora = new Date().getHours();

    if (hora < 13) return "Buenos días";

    if (hora < 20) return "Buenas tardes";

    return "Buenas noches";
  };
  const crearTarea = async () => {
    if (!nuevaTarea.trim()) return;

    const res = await fetch("/api/tareas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        texto: nuevaTarea,
        id_usuario: user.id_usuario,
      }),
    });

    const tarea = await res.json();

    setDashboardData((prev) => ({
      ...prev,
      tareas: [...prev.tareas, tarea],
    }));

    setNuevaTarea("");
  };
  const cambiarEstadoTarea = async (tarea) => {
    await fetch(`/api/tareas/${tarea.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        completada: !tarea.completada,
      }),
    });

    setDashboardData((prev) => ({
      ...prev,
      tareas: prev.tareas.map((t) =>
        t.id === tarea.id ? { ...t, completada: !t.completada } : t,
      ),
    }));
  };
  const editarTarea = async (id) => {
    await fetch(`/api/tareas/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        texto: textoEditar,
      }),
    });

    setDashboardData((prev) => ({
      ...prev,
      tareas: prev.tareas.map((t) =>
        t.id === id ? { ...t, texto: textoEditar } : t,
      ),
    }));

    setEditandoTarea(null);
  };
  const eliminarTarea = async (id) => {
    await fetch(`/api/tareas/${id}`, {
      method: "DELETE",
    });

    setDashboardData((prev) => ({
      ...prev,
      tareas: prev.tareas.filter((t) => t.id !== id),
    }));
  };
  const [loading, setLoading] = useState(true);
  const tareasPendientes =
    dashboardData.tareas?.filter((t) => !t.completada).length || 0;

  if (!user) {
    navigate("/login");
  }

  if (loading) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="dashboard-root">
      <main className="dashboard-main">
        {/* CABECERA */}

        <section className="dashboard-hero">
          <div>
            <h1>
              {obtenerSaludo()}, {user.nombre} 👋
            </h1>

            <p>
              Bienvenido de nuevo. Continúa gestionando tus ejercicios, vídeos y
              análisis tácticos desde un único lugar.
            </p>
          </div>

          <div className="hero-info">
            <div className="hero-date">
              <span className="material-symbols-outlined">calendar_month</span>

              {new Date().toLocaleDateString("es-ES")}
            </div>

            <div className="hero-status">
              <span className="material-symbols-outlined">task_alt</span>
              {tareasPendientes}
              tareas pendientes
            </div>
          </div>
        </section>

        {/* RESUMEN */}

        <section className="dashboard-summary">
          <div className="summary-card">
            <span className="material-symbols-outlined">sports_soccer</span>

            <div>
              <h3>{dashboardData.resumen.ejercicios}</h3>

              <p>Ejercicios</p>
            </div>
          </div>

          <div className="summary-card">
            <span className="material-symbols-outlined">movie</span>

            <div>
              <h3>{dashboardData.resumen.videos}</h3>

              <p>Vídeos</p>
            </div>
          </div>

          <div className="summary-card">
            <span className="material-symbols-outlined">analytics</span>

            <div>
              <h3>{dashboardData.resumen.analisis}</h3>

              <p>Análisis</p>
            </div>
          </div>

          <div className="summary-card">
            <span className="material-symbols-outlined">tactic</span>

            <div>
              <h3>{dashboardData.resumen.formaciones}</h3>

              <p>Formaciones</p>
            </div>
          </div>
        </section>

        {/* GRID */}

        <section className="dashboard-grid">
          {/* IZQUIERDA */}

          <div className="dashboard-column">
            {/* ACCESOS */}

            <div className="dashboard-card">
              <h2>Accesos rápidos</h2>

              <div className="quick-actions">
                <div
                  className="quick-card"
                  onClick={() => navigate("/bibliotecaEjercicios")}
                >
                  <span className="material-symbols-outlined">
                    sports_soccer
                  </span>

                  <h3>Ejercicios</h3>

                  <p>Biblioteca de ejercicios</p>
                </div>

                <div
                  className="quick-card"
                  onClick={() => navigate("/bibliotecaVideos")}
                >
                  <span className="material-symbols-outlined">movie</span>

                  <h3>Vídeos</h3>

                  <p>Biblioteca de vídeos</p>
                </div>

                <div
                  className="quick-card"
                  onClick={() => navigate("/bibliotecaJugadas")}
                >
                  <span className="material-symbols-outlined">
                    conversion_path
                  </span>

                  <h3>Jugadas</h3>

                  <p>Biblioteca de jugadas</p>
                </div>

                <div
                  className="quick-card"
                  onClick={() => navigate("/formaciones")}
                >
                  <span className="material-symbols-outlined">tactic</span>

                  <h3>Formaciones</h3>

                  <p>Biblioteca de formaciones</p>
                </div>
              </div>
            </div>

            {/* EJERCICIOS */}

            <div className="dashboard-card">
              <h2>Últimos ejercicios</h2>

              {dashboardData.ejerciciosRecientes?.map((item) => (
                <div key={item.id} className="exercise-card">
                  <img src={item.preview} alt="" />

                  <div className="exercise-info">
                    <h3>{item.nombre}</h3>

                    <span>{item.tipo}</span>

                    <small>{item.fecha}</small>
                  </div>

                  <div className="exercise-buttons">
                    <button
                      onClick={() =>
                        navigate(`/bibliotecaEjercicios?idEjercicio=${item.id}`)
                      }
                    >
                      Abrir
                    </button>
                    <button
                      onClick={() => navigate(`/entrenamientos/${item.id}`)}
                    >
                      Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ANALISIS */}

            <div className="dashboard-card">
              <h2>Últimos análisis</h2>

              {dashboardData.analisisRecientes?.map((item) => (
                <div key={item.id} className="analysis-card">
                  <img src={item.miniatura} />

                  <div>
                    <h3>{item.nombre}</h3>

                    <span className={`status ${item.estado}`}>
                      {item.estado}
                    </span>
                  </div>
                  <button
                    className="action-btn"
                    onClick={() => navigate(`/panelMetricasVideo/${item.id}`)}
                  >
                    Abrir
                  </button>
                </div>
              ))}
            </div>

            {/* FORMACIONES */}

            <div className="dashboard-card">
              <h2>Últimas formaciones</h2>

              {dashboardData.formacionesRecientes?.map((item) => (
                <div key={item.id} className="formation-card">
                  <div className="mini-pitch">● ● ● ● ● ● ● ● ● ● ●</div>

                  <div>
                    <h3>{item.nombre}</h3>

                    <small>{item.tipo}</small>
                  </div>

                  <button
                    className="action-btn"
                    onClick={() =>
                      navigate("/formaciones", {
                        state: {
                          formationId: item.id,
                        },
                      })
                    }
                  >
                    Abrir
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* DERECHA */}

          <div className="dashboard-column-small">
            <div className="dashboard-card">
              <div className="card-header">
                <div>
                  <h2>Checklist</h2>
                  <span>{tareasPendientes} tareas pendientes</span>
                </div>
              </div>
              <div className="tasks-container">
                {dashboardData.tareas?.map((tarea) => (
                  <div
                    key={tarea.id}
                    className={`task-item ${
                      tarea.completada ? "completed" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={tarea.completada}
                      onChange={() => cambiarEstadoTarea(tarea)}
                    />

                    {editandoTarea === tarea.id ? (
                      <input
                        value={textoEditar}
                        onChange={(e) => setTextoEditar(e.target.value)}
                        className="task-edit"
                      />
                    ) : (
                      <span>{tarea.texto}</span>
                    )}

                    <div className="task-actions">
                      {editandoTarea === tarea.id ? (
                        <button onClick={() => editarTarea(tarea.id)}>✔</button>
                      ) : (
                        <button
                          onClick={() => {
                            setEditandoTarea(tarea.id);
                            setTextoEditar(tarea.texto);
                          }}
                        >
                          ✏
                        </button>
                      )}

                      <button onClick={() => eliminarTarea(tarea.id)}>
                        🗑
                      </button>
                    </div>
                  </div>
                ))}

                <input
                  className="new-task-input"
                  placeholder="Nueva tarea..."
                  value={nuevaTarea}
                  onChange={(e) => setNuevaTarea(e.target.value)}
                />

                <button className="new-task" onClick={crearTarea}>
                  + Añadir tarea
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
