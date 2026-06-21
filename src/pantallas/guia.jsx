import "../styles/guia.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";

export default function Guia() {
  return (
    <div className="guia-root">
      <Header showBack />

      <div className="layout">
        <Sidebar />

        <main className="guia-main">
          {/* HEADER SECTION */}
          <header className="guia-header">
            <div className="badge">Manual de Operaciones Tácticas</div>
            <h1>Guía de Usuario</h1>
            <p>
              Domina el ecosistema GameView. Desde el análisis cinemático hasta
              el diseño de sesiones de entrenamiento.
            </p>
          </header>

          {/* GRID */}
          <div className="guia-grid">
            {/* BIG CARD */}
            <section className="card big">
              <div className="card-image">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAM86zvkQcHWj7WK6O46VoJEC5tbCQCXP-LQIpbpEmYc5ZfnwRciKEELkX12f192O8Jxbi7PoayxJHqHe6JUBj4663F1xH38uu_0UEFC-5-bDOgKz1oF1-SXS9atSofhVARvVeIFIwM5y6D4HIJvFJ57m6xI0UZ9nFBnN87xqqgOZPk7D5RS_z9Ff0HMDpXm0VR3A9f5dMdhIf0OqEIKb1eP9qLkzWcDUHUhR1Xwmkto95VQHv1OCqlnpMUtCiUpquc7ooAXLh3-zaM"
                  alt=""
                />
              </div>
              <div className="card-body">
                <h2>Dashboard & Métricas</h2>
                <p>
                  Visualiza el rendimiento en tiempo real con más de 200 KPIs
                  por partido.
                </p>

                <div className="stats-mini">
                  <div>xG</div>
                  <div>PPDA</div>
                  <div>85%</div>
                  <div>12km</div>
                </div>
              </div>
            </section>

            {/* SIDE COLUMN */}
            <div className="side-col">
              <div className="card upload">
                <h3>Carga de Vídeo</h3>
                <p>Subida 4K con IA de eventos automáticos.</p>
              </div>

              <div className="card tactical">
                <h3>Tactical Player</h3>
                <p>Análisis táctico sobre vídeo en tiempo real.</p>
              </div>
            </div>

            {/* SMALL CARDS */}
            <section className="card">
              <h3>Pizarra Táctica</h3>
              <p>Diseña sistemas de juego en 2D.</p>
            </section>

            <section className="card">
              <h3>Redes de Pase</h3>
              <p>Analiza conexiones reales del equipo.</p>
            </section>

            <section className="card">
              <h3>Diseñador de Entrenos</h3>
              <p>Crea sesiones completas profesionales.</p>
            </section>
          </div>

          {/* FOOTER */}
          <footer className="guia-footer">
            <span>EMERALD PITCH</span>
            <small>v4.2.0 Tactical Suite</small>
          </footer>
        </main>
      </div>
    </div>
  );
}
