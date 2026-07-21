import "../styles/dashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("usuario") || "null");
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

  const [loading, setLoading] = useState(true);

  if (!user) {
    navigate("/login");
  }

  if (loading) {
    return <div>Cargando...</div>;
  }
  console.log("Ejercicios recientes: " + dashboardData.ejerciciosRecientes);
  console.log("Analisis recientes:", dashboardData.analisisRecientes);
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
          <div className="summary-card">
            <span className="material-symbols-outlined">conversion_path</span>

            <div>
              <h3>{dashboardData.resumen.jugadas}</h3>

              <p>Jugadas</p>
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

            {/* ANALISIS */}
            <div className="dashboard-card">
              <h2>Últimos análisis</h2>

              {dashboardData.analisisRecientes?.length > 0 ? (
                dashboardData.analisisRecientes.map((item) => (
                  <div key={item.id} className="dashboard-item">
                    <div className="item-icon analysis-color">
                      <span className="material-symbols-outlined">
                        analytics
                      </span>
                    </div>

                    <div className="item-body">
                      <h3>{item.nombre}</h3>

                      <div className="item-meta">
                        <span>
                          <span className="material-symbols-outlined">
                            calendar_month
                          </span>
                          {item.fecha}
                        </span>

                        {item.tags?.map((tag) => (
                          <span className="tag" key={tag}>
                            <span className="material-symbols-outlined">
                              label
                            </span>
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="item-actions">
                        <button
                          className="dashboard-action-btn"
                          onClick={() =>
                            navigate(`/panelMetricasVideo/${item.id}`)
                          }
                        >
                          Abrir análisis
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="dashboard-empty">
                  Todavía no has realizado ningún análisis de vídeo.
                </p>
              )}
            </div>
          </div>
          <div className="dashboard-column-small">
            {/* EJERCICIOS */}
            <div className="dashboard-card">
              <h2>Últimos ejercicios</h2>

              {dashboardData.ejerciciosRecientes?.length > 0 ? (
                dashboardData.ejerciciosRecientes.map((item) => (
                  <div key={item.id} className="dashboard-item">
                    <div className="item-icon">
                      <span className="material-symbols-outlined">
                        sports_soccer
                      </span>
                    </div>

                    <div className="item-body">
                      <h3>{item.nombre}</h3>

                      <div className="item-meta">
                        <span>
                          <span className="material-symbols-outlined">
                            calendar_month
                          </span>
                          {item.fecha}
                        </span>
                      </div>

                      <div className="item-actions">
                        <button
                          className="dashboard-action-btn"
                          onClick={() =>
                            navigate(
                              `/bibliotecaEjercicios?idEjercicio=${item.id}`,
                            )
                          }
                        >
                          Abrir
                        </button>

                        <button
                          className="dashboard-action-btn secondary"
                          onClick={() => navigate(`/entrenamientos/${item.id}`)}
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="dashboard-empty">
                  Todavía no has creado ningún ejercicio.
                </p>
              )}
            </div>
            <div className="dashboard-card">
              <h2>Últimas formaciones</h2>

              {dashboardData.formacionesRecientes?.length > 0 ? (
                dashboardData.formacionesRecientes.map((item) => (
                  <div key={item.id} className="dashboard-item">
                    <div className="item-icon formation-color">
                      <span className="material-symbols-outlined">tactic</span>
                    </div>

                    <div className="item-body">
                      <h3>{item.nombre}</h3>

                      <div className="item-meta">
                        <span>
                          <span className="material-symbols-outlined">
                            schema
                          </span>
                          {item.tipo}
                        </span>
                      </div>

                      <div className="item-actions">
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
                          Abrir formación
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="dashboard-empty">
                  Todavía no has creado ninguna formación.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
