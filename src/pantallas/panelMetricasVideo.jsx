import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();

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
  const buildExportPayload = async () => {
    return {
      mode: "metrics",
      metrics: {
        video,
        radarData,
        colors: {
          team0: color0,
          team1: color1,
        },
      },
    };
  };
  const team0 = video.metricas?.team_0;
  const team1 = video.metricas?.team_1;

  const metrics = [
    {
      key: "anchura_media",
      label: "Anchura",
      decimals: 1,
    },
    {
      key: "profundidad_media",
      label: "Profundidad",
      decimals: 1,
    },
    {
      key: "superficie_media",
      label: "Superficie",
      decimals: 0,
    },
    {
      key: "distancia_media",
      label: "Distancia",
      decimals: 1,
    },
    {
      key: "compacidad_media",
      label: "Compacidad",
      decimals: 2,
    },
  ];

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
  const radarData = metrics.map((metric) => {
    const [v0, v1] = normalize(team0[metric.key], team1[metric.key]);

    return {
      metric: metric.label,
      Equipo0: v0,
      Equipo1: v1,
    };
  });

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
        <button
          className="save-btn secondary"
          onClick={async () => {
            navigate("/exportarResultados", {
              state: await buildExportPayload(),
            });
          }}
        >
          Exportar métricas
        </button>
        <section className="metrics-grid">
          {metrics.map((metric) => (
            <div className="metric-card" key={metric.key}>
              <span>{metric.label} media</span>

              <div className="metricTeams">
                <p className="teamLabel">
                  <span className="teamDot" style={{ background: color0 }} />
                  Equipo 0
                </p>

                <h2>{team0[metric.key].toFixed(metric.decimals)}</h2>

                <p className="teamLabel">
                  <span className="teamDot" style={{ background: color1 }} />
                  Equipo 1
                </p>

                <h2>{team1[metric.key].toFixed(metric.decimals)}</h2>
              </div>
            </div>
          ))}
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
              {metrics.map((metric) => (
                <tr key={metric.key}>
                  <td>{metric.label}</td>

                  <td>{team0[metric.key].toFixed(metric.decimals)}</td>

                  <td>{team1[metric.key].toFixed(metric.decimals)}</td>
                </tr>
              ))}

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
