import "../styles/panelMetricasVideo.css";
//import { useParams } from "react-router-dom";

export default function TacticalMetricsPanel() {
  //const { idVideo } = useParams();
  return (
    <main className="metrics-layout">
      {/* espacio para el header */}
      <div className="metrics-container">
        <section className="metrics-header">
          <div>
            <p className="section-subtitle">Tactical Analytics</p>

            <h1>Panel de Métricas Tácticas</h1>

            <span>Manchester City vs Real Madrid · Minuto 74</span>
          </div>

          <div className="header-buttons">
            <button className="secondary-btn">Exportar</button>

            <button className="primary-btn">Ajustar Vista</button>
          </div>
        </section>

        {/* KPIs */}

        <section className="metrics-grid">
          <div className="metric-card">
            <span>Índice Ofensivo</span>

            <h2>84.2</h2>

            <div className="progress">
              <div className="progress-fill" style={{ width: "84%" }} />
            </div>
          </div>

          <div className="metric-card">
            <span>Índice Defensivo</span>

            <h2>72.9</h2>

            <div className="progress">
              <div className="progress-fill" style={{ width: "73%" }} />
            </div>
          </div>

          <div className="metric-card">
            <span>Posesión</span>

            <h2>58%</h2>

            <div className="progress">
              <div className="progress-fill" style={{ width: "58%" }} />
            </div>
          </div>

          <div className="metric-card">
            <span>Precisión de pase</span>

            <h2>91%</h2>

            <div className="progress">
              <div className="progress-fill" style={{ width: "91%" }} />
            </div>
          </div>
        </section>

        {/* gráficos */}

        <section className="charts-grid">
          <div className="panel">
            <h3 className="section-title">Forma táctica del equipo</h3>

            <div className="chart radar-chart">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" />

                <circle cx="50" cy="50" r="30" />

                <circle cx="50" cy="50" r="15" />

                <path d="M50 15 L80 40 L70 75 L30 75 L20 40 Z" />
              </svg>
            </div>

            <div className="info-list">
              <p>
                PPDA <b>8.4</b>
              </p>

              <p>
                Compactación <b>24.2m</b>
              </p>
            </div>
          </div>

          <div className="panel">
            <div className="chart-header">
              <h3 className="section-title">Profundidad Línea Defensiva</h3>

              <div className="legend">
                <span className="green-dot">Partido</span>

                <span className="gray-dot">Media</span>
              </div>
            </div>

            <div className="chart line-chart">
              <svg viewBox="0 0 500 150">
                <path
                  className="area"
                  d="M0 100 Q50 80 100 90 T200 60 T300 110 T400 50 T500 70 V150 H0Z"
                />

                <path
                  className="line"
                  d="M0 100 Q50 80 100 90 T200 60 T300 110 T400 50 T500 70"
                />

                <path
                  className="ref"
                  d="M0 80 Q50 85 100 75 T200 80 T300 82 T400 78 T500 81"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* inferiores */}

        <section className="bottom-grid">
          <div className="panel">
            <h3 className="section-title">Ocupación del mediocampo</h3>

            <div className="occupancy">
              <div style={{ height: "60%" }} />

              <div style={{ height: "85%" }} />

              <div className="active" style={{ height: "100%" }} />

              <div style={{ height: "75%" }} />

              <div style={{ height: "45%" }} />
            </div>
          </div>

          <div className="panel">
            <h3 className="section-title">Control Espacial</h3>

            <div className="zones">
              <div className="zone">12%</div>

              <div className="zone active">42%</div>

              <div className="zone">15%</div>

              <div className="zone">8%</div>

              <div className="zone">18%</div>

              <div className="zone">5%</div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
