import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/panelMetricasVideo.css";

export default function TacticalMetricsPanel() {
  const { idVideo } = useParams();

  const [video, setVideo] = useState(null);

  useEffect(() => {
    fetch("/api/video/" + idVideo)
      .then((r) => r.json())
      .then((data) => {
        console.log(data.video.metricas);
        setVideo(data.video);
      });
  }, [idVideo]);
  console.log(video);
  if (!video) {
    return <h2>Cargando...</h2>;
  }

  const team0 = video.metricas?.team_0;
  const team1 = video.metricas?.team_1;

  if (!team0 || !team1) {
    return (
      <main className="metrics-layout">
        <div className="metrics-container">
          <h2>No hay métricas disponibles para este vídeo.</h2>
        </div>
      </main>
    );
  }

  //const { idVideo } = useParams();
  return (
    <main className="metrics-layout">
      {/* espacio para el header */}
      <div className="metrics-container">
        <section className="metrics-header">
          <div>
            <p className="section-subtitle">Tactical Analytics</p>

            <h1>Panel de métricas</h1>

            <span>{video.nombre_archivo}</span>
          </div>
        </section>
        <section className="metrics-grid">
          <div className="metric-card">
            <span>Anchura media</span>

            <div className="metricTeams">
              <p>Equipo 0</p>
              <h2>{team0.anchura_media.toFixed(1)}</h2>

              <p>Equipo 1</p>
              <h2>{team1.anchura_media.toFixed(1)}</h2>
            </div>
          </div>

          <div className="metric-card">
            <span>Profundidad media</span>

            <div className="metricTeams">
              <p>Equipo 0</p>
              <h2>{team0.profundidad_media.toFixed(1)}</h2>

              <p>Equipo 1</p>
              <h2>{team1.profundidad_media.toFixed(1)}</h2>
            </div>
          </div>

          <div className="metric-card">
            <span>Superficie media</span>

            <div className="metricTeams">
              <p>Equipo 0</p>
              <h2>{team0.superficie_media.toFixed(0)}</h2>

              <p>Equipo 1</p>
              <h2>{team1.superficie_media.toFixed(0)}</h2>
            </div>
          </div>

          <div className="metric-card">
            <span>Distancia media</span>

            <div className="metricTeams">
              <p>Equipo 0</p>
              <h2>{team0.distancia_media.toFixed(1)}</h2>

              <p>Equipo 1</p>
              <h2>{team1.distancia_media.toFixed(1)}</h2>
            </div>
          </div>
        </section>
        <section className="panel">
          <h2 className="section-title">Comparativa de equipos</h2>

          <table className="metricsTable">
            <thead>
              <tr>
                <th>Métrica</th>

                <th>Equipo 0</th>

                <th>Equipo 1</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>Anchura</td>

                <td>{team0.anchura_media.toFixed(1)}</td>

                <td>{team1.anchura_media.toFixed(1)}</td>
              </tr>

              <tr>
                <td>Profundidad</td>

                <td>{team0.profundidad_media.toFixed(1)}</td>

                <td>{team1.profundidad_media.toFixed(1)}</td>
              </tr>

              <tr>
                <td>Superficie</td>

                <td>{team0.superficie_media.toFixed(0)}</td>

                <td>{team1.superficie_media.toFixed(0)}</td>
              </tr>

              <tr>
                <td>Distancia media</td>

                <td>{team0.distancia_media.toFixed(1)}</td>

                <td>{team1.distancia_media.toFixed(1)}</td>
              </tr>

              <tr>
                <td>Fase predominante</td>

                <td>{team0.tipo_fase_predominante}</td>

                <td>{team1.tipo_fase_predominante}</td>
              </tr>
            </tbody>
          </table>
        </section>
        <section className="phaseGrid">
          <div className="panel">
            <h3>Equipo 0</h3>

            <div className="phase">{team0.tipo_fase_predominante}</div>
          </div>

          <div className="panel">
            <h3>Equipo 1</h3>

            <div className="phase">{team1.tipo_fase_predominante}</div>
          </div>
        </section>
        <section className="panel">
          <h2 className="section-title">Comparativa de anchura</h2>

          <div className="compare">
            <p>Equipo 0</p>

            <div className="bar">
              <div
                className="fill"
                style={{
                  width: `${
                    (team0.anchura_media /
                      Math.max(team0.anchura_media, team1.anchura_media)) *
                    100
                  }%`,
                }}
              />
            </div>

            <span>{team0.anchura_media.toFixed(1)}</span>
          </div>

          <div className="compare">
            <p>Equipo 1</p>

            <div className="bar">
              <div
                className="fill"
                style={{
                  width: `${
                    (team1.anchura_media /
                      Math.max(team0.anchura_media, team1.anchura_media)) *
                    100
                  }%`,
                }}
              />
            </div>

            <span>{team1.anchura_media.toFixed(1)}</span>
          </div>
        </section>
      </div>
    </main>
  );
}
