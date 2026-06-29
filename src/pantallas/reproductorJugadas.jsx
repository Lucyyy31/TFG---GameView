import { useState } from "react";
import "../styles/reproductorJugadas.css";
import { useNavigate } from "react-router-dom";

export default function VideoPlayer() {
  const [view, setView] = useState("real");
  const [heatmapOpen, setHeatmapOpen] = useState(false);
  const [networkOpen, setNetworkOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="va">
      {/* HEADER (dejas espacio para tu sidebar externo) */}
      <header className="va__header">
        <div className="va__title">
          <span>⚽ GameView Football</span>
        </div>

        <input className="va__search" placeholder="Buscar acciones..." />

        <div className="va__actions">
          <button>🔔</button>
          <button>❓</button>
          <button className="va__profile">Mi cuenta</button>
        </div>
      </header>

      {/* MAIN */}
      <main className="va__main">
        {/* VIDEO AREA */}
        <section className="va__video">
          <img
            className="va__videoImg"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwfF4cs-o9a6auSk10NoTi56b7FBp92wZtr6Yij7ZlExRplriZzhVCnhLzanPTlxY4zHDgnjuPY6CYGoAfnBhlSUhHuLK08IlAXNI2jAjhGFNRjv9BoGCF4uhVIl4QbwSU9-k_8ZBk8VFmq0c11dpjm8nZ13NWsLO7kkIPG_0KW67fz5mZ3fkRZhAR36sYCjghh1hpRcWdxetDbXPHY2SlWZBPD58qwzveaGQhkkLZSPeCFtTWsCQ68ubrAlcQ4ZbSzUSOaaJ8RYq1"
            alt="video"
          />

          {/* OVERLAY */}
          <div className="va__overlay">
            <h3>Zone 14 Penetration</h3>
            <p>Active Sequence</p>
          </div>

          {/* PLAYER CONTROLS */}
          <div className="va__controls">
            <button>⏮</button>
            <button>⏪</button>
            <button className="play">⏯</button>
            <button>⏩</button>
            <button>⏭</button>

            <div className="va__timeline">
              <div className="va__progress" />
            </div>

            <span className="va__time">00:42:15 / 01:30:00</span>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <aside className="va__panel">
          {/* VIEW SWITCH */}
          <div className="va__card">
            <p className="va__label">View</p>

            <div className="va__switch">
              <button
                className={view === "real" ? "active" : ""}
                onClick={() => setView("real")}
              >
                Video Real
              </button>

              <button
                className={view === "2d" ? "active" : ""}
                onClick={() => setView("2d")}
              >
                2D Tactical
              </button>
            </div>
          </div>

          {/* FRAME */}
          <div className="va__card">
            <p className="va__label">Frame</p>
            <h2>3 / 244</h2>
          </div>

          {/* HEATMAP */}
          <div className="va__miniCard">
            <div className="va__miniHeader">
              <span>Heatmap</span>
              <button onClick={() => setHeatmapOpen(true)}>⤢</button>
            </div>

            <div className="va__miniBox heatmap" />
          </div>

          {/* PASS NETWORK */}
          <div className="va__miniCard">
            <div className="va__miniHeader">
              <span>Pass Network</span>
              <button onClick={() => setNetworkOpen(true)}>⤢</button>
            </div>

            <div className="va__miniBox network" />
          </div>

          {/* METRICS BUTTON */}
          <button
            className="va__metricsBtn"
            onClick={() => navigate("/panelMetricasVideo")}
          >
            Acceder a Panel de Métricas
          </button>
        </aside>
      </main>

      {/* HEATMAP MODAL */}
      {heatmapOpen && (
        <div className="va__modal" onClick={() => setHeatmapOpen(false)}>
          <div className="va__modalContent">
            <h2>Heatmap - Expanded View</h2>
            <div className="va__big heatmap" />
          </div>
        </div>
      )}

      {/* NETWORK MODAL */}
      {networkOpen && (
        <div className="va__modal" onClick={() => setNetworkOpen(false)}>
          <div className="va__modalContent">
            <h2>Pass Network - Expanded View</h2>
            <div className="va__big network" />
          </div>
        </div>
      )}
    </div>
  );
}
