import "../styles/dashboard.css";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-root">
      <div className="layout">
        <main className="main">
          {/* HEADER */}
          <section className="dashboard-header">
            <h1>Centro de entrenamiento</h1>
            <p>
              Gestiona ejercicios, vídeos y análisis táctico desde un único
              lugar
            </p>
          </section>

          {/* MAIN ACTIONS */}
          <section className="main-actions">
            <div
              className="action-card video"
              onClick={() => navigate("/bibliotecaVideos")}
            >
              <div className="action-icon">📹</div>
              <div>
                <h3>Biblioteca de vídeos</h3>
                <p>Visualiza y analiza los vídeos guardados</p>
              </div>
              <span className="arrow">→</span>
            </div>

            <div
              className="action-card plays"
              onClick={() => navigate("/reproductorJugadas")}
            >
              <div className="action-icon">▶</div>
              <div>
                <h3>Reproductor de jugadas</h3>
                <p>Reproduce y estudia secuencias tácticas</p>
              </div>
              <span className="arrow">→</span>
            </div>
          </section>

          {/* STATS */}
          <section className="stats">
            <div className="stat-card">
              <h4>Ejercicios</h4>
              <span>18</span>
            </div>

            <div className="stat-card">
              <h4>Vídeos</h4>
              <span>12</span>
            </div>

            <div className="stat-card">
              <h4>Tiempo total</h4>
              <span>15h</span>
            </div>

            <div className="stat-card">
              <h4>Sesiones</h4>
              <span>6</span>
            </div>
          </section>

          {/* WELCOME */}
          <section className="welcome">
            <div className="welcome-card">
              <h2>Football Tactic Manager</h2>
              <p>
                Plataforma para crear, organizar y analizar ejercicios tácticos
                y vídeos de entrenamiento.
              </p>

              <div className="welcome-buttons">
                <button onClick={() => navigate("/bibliotecaEjercicios")}>
                  Ejercicios
                </button>

                <button onClick={() => navigate("/bibliotecaVideos")}>
                  Vídeos
                </button>
              </div>
            </div>
          </section>

          {/* RECENT */}
          <section className="recent">
            <h2>Ejercicios recientes</h2>

            <div className="recent-list">
              <div className="recent-item">
                <div>
                  <h4>Rondo 4v2</h4>
                  <p>Hace 1 hora</p>
                </div>
              </div>

              <div className="recent-item">
                <div>
                  <h4>Finalización 3v2</h4>
                  <p>Ayer</p>
                </div>
              </div>

              <div className="recent-item">
                <div>
                  <h4>Salida de balón</h4>
                  <p>Hace 3 días</p>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
