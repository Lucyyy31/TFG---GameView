import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/panelMetricasVideo.css";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function TacticalMetricsPanel() {
  const { idVideo } = useParams();
  const [video, setVideo] = useState(null);

  useEffect(() => {
    fetch("/api/video/" + idVideo)
      .then((r) => r.json())
      .then((data) => {
        console.log(data.video.metricas);
        setVideo(data.video);
        console.log(data.video);
      });
  }, [idVideo]);
  console.log(video);
  if (!video) {
    return <h2>Cargando...</h2>;
  }

  const team0 = video.metricas?.team_0;
  const team1 = video.metricas?.team_1;

  const color0 = "rgb(255,0,0)";
  const color1 = "rgb(0,0,255)";
  if (!team0 || !team1) {
    return (
      <main className="metrics-layout">
        <div className="metrics-container">
          <h2>No hay métricas disponibles para este vídeo.</h2>
        </div>
      </main>
    );
  }
  function normalize(v0, v1) {
    const max = Math.max(v0, v1);

    if (max === 0) {
      return [0, 0];
    }

    return [v0 / max, v1 / max];
  }
  const [w0, w1] = normalize(team0.anchura_media, team1.anchura_media);

  const [d0, d1] = normalize(team0.profundidad_media, team1.profundidad_media);

  const [a0, a1] = normalize(team0.superficie_media, team1.superficie_media);

  const [dist0, dist1] = normalize(
    team0.distancia_media,
    team1.distancia_media,
  );

  const [c0, c1] = normalize(team0.compacidad_media, team1.compacidad_media);

  const radarData = [
    {
      metric: "Anchura",
      Equipo0: w0,
      Equipo1: w1,
    },
    {
      metric: "Profundidad",
      Equipo0: d0,
      Equipo1: d1,
    },
    {
      metric: "Superficie",
      Equipo0: a0,
      Equipo1: a1,
    },
    {
      metric: "Distancia",
      Equipo0: dist0,
      Equipo1: dist1,
    },
    {
      metric: "Compacidad",
      Equipo0: c0,
      Equipo1: c1,
    },
  ];
  const barData = [
    {
      name: "Anchura",
      Equipo0: team0.anchura_media,
      Equipo1: team1.anchura_media,
    },
    {
      name: "Profundidad",
      Equipo0: team0.profundidad_media,
      Equipo1: team1.profundidad_media,
    },
    {
      name: "Superficie",
      Equipo0: team0.superficie_media,
      Equipo1: team1.superficie_media,
    },
    {
      name: "Distancia",
      Equipo0: team0.distancia_media,
      Equipo1: team1.distancia_media,
    },
    {
      name: "Compacidad",
      Equipo0: team0.compacidad_media,
      Equipo1: team1.compacidad_media,
    },
  ];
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
              <p className="teamLabel">
                <span className="teamDot" style={{ background: color0 }} />
                Equipo 0
              </p>
              <h2>{team0.anchura_media.toFixed(1)}</h2>

              <p className="teamLabel">
                <span className="teamDot" style={{ background: color1 }} />
                Equipo 1
              </p>
              <h2>{team1.anchura_media.toFixed(1)}</h2>
            </div>
          </div>

          <div className="metric-card">
            <span>Profundidad media</span>

            <div className="metricTeams">
              <p className="teamLabel">
                <span className="teamDot" style={{ background: color0 }} />
                Equipo 0
              </p>
              <h2>{team0.profundidad_media.toFixed(1)}</h2>

              <p className="teamLabel">
                <span className="teamDot" style={{ background: color1 }} />
                Equipo 1
              </p>
              <h2>{team1.profundidad_media.toFixed(1)}</h2>
            </div>
          </div>

          <div className="metric-card">
            <span>Superficie media</span>

            <div className="metricTeams">
              <p className="teamLabel">
                <span className="teamDot" style={{ background: color0 }} />
                Equipo 0
              </p>
              <h2>{team0.superficie_media.toFixed(0)}</h2>

              <p className="teamLabel">
                <span className="teamDot" style={{ background: color1 }} />
                Equipo 1
              </p>
              <h2>{team1.superficie_media.toFixed(0)}</h2>
            </div>
          </div>

          <div className="metric-card">
            <span>Distancia media</span>

            <div className="metricTeams">
              <p className="teamLabel">
                <span className="teamDot" style={{ background: color0 }} />
                Equipo 0
              </p>
              <h2>{team0.distancia_media.toFixed(1)}</h2>

              <p className="teamLabel">
                <span className="teamDot" style={{ background: color1 }} />
                Equipo 1
              </p>
              <h2>{team1.distancia_media.toFixed(1)}</h2>
            </div>
          </div>
          <div className="metric-card">
            <span>Compacidad media</span>

            <div className="metricTeams">
              <p className="teamLabel">
                <span className="teamDot" style={{ background: color0 }} />
                Equipo 0
              </p>

              <h2>{team0.compacidad_media.toFixed(2)}</h2>

              <p className="teamLabel">
                <span className="teamDot" style={{ background: color1 }} />
                Equipo 1
              </p>

              <h2>{team1.compacidad_media.toFixed(2)}</h2>
            </div>
          </div>
        </section>
        <section className="panel">
          <h2 className="section-title">Comparativa táctica</h2>

          <div style={{ width: "100%", height: 500 }}>
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid />

                <PolarAngleAxis dataKey="metric" />

                <PolarRadiusAxis domain={[0, 1]} />

                <Radar
                  name="Equipo 0"
                  dataKey="Equipo0"
                  stroke={color0}
                  fill={color0}
                  fillOpacity={0.3}
                />

                <Radar
                  name="Equipo 1"
                  dataKey="Equipo1"
                  stroke={color1}
                  fill={color1}
                  fillOpacity={0.3}
                />

                <Legend />
              </RadarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Bar dataKey="Equipo0" fill={color0} />

                <Bar dataKey="Equipo1" fill={color1} />
              </BarChart>
            </ResponsiveContainer>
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
                <td>Compacidad</td>

                <td>{team0.compacidad_media.toFixed(2)}</td>

                <td>{team1.compacidad_media.toFixed(2)}</td>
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
      </div>
    </main>
  );
}
