import "../styles/evaluacionJugada.css";
import Header from "../componentes/header";

export default function EvaluacionJugada() {
  return (
    <div className="evaluacion-container">
      <Header showBack />

      <main className="evaluacion-main">
        {/* HEADER */}
        <div className="eval-header">
          <div>
            <p className="tag">Análisis Táctico de Jugada</p>
            <h1>Estadísticas Completas</h1>
          </div>

          <button className="btn-export">
            <span className="material-symbols-outlined">download</span>
            Exportar Resultados
          </button>
        </div>

        {/* GRID */}
        <div className="eval-grid">
          {/* LEFT METRICS */}
          <div className="metrics-col">
            <div className="metric-card">
              <div className="metric-top">
                <span>Anchura</span>
                <span className="material-symbols-outlined">straighten</span>
              </div>
              <h2>54.2m</h2>
            </div>

            <div className="metric-card">
              <div className="metric-top">
                <span>Profundidad</span>
                <span className="material-symbols-outlined">unfold_more</span>
              </div>
              <h2>38.9m</h2>
            </div>

            <div className="metric-card">
              <div className="metric-top">
                <span>Superficie</span>
                <span className="material-symbols-outlined">texture</span>
              </div>
              <h2>2.1k m²</h2>
            </div>
          </div>

          {/* PITCH */}
          <div className="pitch-box">
            <h3>Mapa de Densidad Táctica</h3>

            <div className="fake-pitch">
              <div className="center-line" />
              <div className="circle" />
            </div>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="bottom-stats">
          <div className="stat">
            <span>Intensidad Máx.</span>
            <h3>32.4 km/h</h3>
          </div>

          <div className="stat">
            <span>Distancia Equipo</span>
            <h3>112.5 km</h3>
          </div>
        </div>
      </main>
    </div>
  );
}
