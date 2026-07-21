import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toPng } from "html-to-image";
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
  Cell,
  YAxis,
  Tooltip,
  LabelList,
} from "recharts";
import Popup from "../componentes/Popup.jsx";

export default function TacticalMetricsPanel() {
  const chartsRef = useRef();
  const { idVideo } = useParams();
  const [video, setVideo] = useState(null);
  const navigate = useNavigate();
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    fetch("/api/video/" + idVideo)
      .then((r) => r.json())
      .then((data) => {
        console.log(data.video.metricas);
        setVideo(data.video);
        console.log("Datos del vídeo" + data.video);
      });
  }, [idVideo]);
  console.log(video);
  if (!video) {
    return <h2>Cargando...</h2>;
  }
  const buildExportPayload = async () => {
    const chartsImage = await toPng(chartsRef.current);

    return {
      mode: "metrics",

      metrics: {
        video,

        team0,

        team1,

        metrics,

        comparisonData,

        barData,

        chartsImage,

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
      icon: "width",
      unit: " px",
      decimals: 1,
    },

    {
      key: "profundidad_media",
      label: "Profundidad",
      icon: "height",
      unit: " px",
      decimals: 1,
    },

    {
      key: "superficie_media",
      label: "Superficie",
      icon: "crop_square",
      unit: " px²",
      decimals: 0,
    },

    {
      key: "distancia_media",
      label: "Distancia",
      icon: "straighten",
      unit: " px",
      decimals: 1,
    },

    {
      key: "compacidad_media",
      label: "Compacidad",
      icon: "compress",
      unit: "",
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

  const barData = metrics.map((metric) => ({
    metric: metric.label,
    Equipo0: Number(team0[metric.key].toFixed(metric.decimals)),
    Equipo1: Number(team1[metric.key].toFixed(metric.decimals)),
  }));

  const comparisonData = metrics.map((metric) => {
    const v0 = team0[metric.key];
    const v1 = team1[metric.key];

    return {
      metric: metric.label,

      value0: Number(v0.toFixed(metric.decimals)),
      value1: Number(v1.toFixed(metric.decimals)),

      winner: v0 > v1 ? "Equipo 0" : v1 > v0 ? "Equipo 1" : "Empate",

      difference: Number(Math.abs(v0 - v1).toFixed(metric.decimals)),
    };
  });
  const getPhaseIcon = (phase) => {
    switch (phase) {
      case "Ofensiva":
        return "swords";

      case "Defensiva":
        return "shield";

      default:
        return "balance";
    }
  };
  const getPhaseClass = (phase) => {
    switch (phase) {
      case "Ofensiva":
        return "phaseOffensive";

      case "Defensiva":
        return "phaseDefensive";

      default:
        return "phaseBalanced";
    }
  };

  const winsTeam0 = comparisonData.filter(
    (c) => c.winner === "Equipo 0",
  ).length;
  const winsTeam1 = comparisonData.filter(
    (c) => c.winner === "Equipo 1",
  ).length;

  let summary = "";

  if (winsTeam0 > winsTeam1) {
    summary += `El Equipo 0 presenta un comportamiento táctico superior en ${winsTeam0} de las ${metrics.length} métricas analizadas. `;
  } else if (winsTeam1 > winsTeam0) {
    summary += `El Equipo 1 obtiene mejores valores en ${winsTeam1} de las ${metrics.length} métricas evaluadas. `;
  } else {
    summary +=
      "Ambos equipos muestran un rendimiento táctico muy equilibrado. ";
  }

  summary += `El Equipo 0 desarrolla una fase predominantemente ${team0.tipo_fase_predominante.toLowerCase()}, mientras que el Equipo 1 presenta una fase ${team1.tipo_fase_predominante.toLowerCase()}.`;

  //const { idVideo } = useParams();
  return (
    <main className="metrics-layout">
      {/* espacio para el header */}
      <div className="metrics-container">
        <section className="metrics-header">
          <div>
            <p className="section-subtitle">Tactical Analytics</p>

            <div className="titleRow">
              <h1>Panel de métricas</h1>

              <button className="infoBtn" onClick={() => setShowInfo(true)}>
                <span className="material-symbols-outlined">info</span>

                <span>Interpretación de métricas</span>
              </button>
            </div>

            <div className="videoName">
              <span className="material-symbols-outlined">videocam</span>

              <span>{video.nombre_archivo}</span>
            </div>
          </div>
          <button
            className="save-btn secondary"
            onClick={async () => {
              navigate("/exportarResultados", {
                state: await buildExportPayload(),
              });
            }}
          >
            <span className="material-symbols-outlined">download</span>
            Exportar métricas
          </button>
        </section>
        <div className="metricsSummary">
          <div>
            <span className="material-symbols-outlined">analytics</span>

            <p>5 métricas</p>
          </div>

          <div>
            <span className="material-symbols-outlined">groups</span>

            <p>2 equipos</p>
          </div>

          <div>
            <span className="material-symbols-outlined">movie</span>

            <p>{video.fps} frames</p>
          </div>
        </div>
        <section className="metrics-grid">
          {metrics.map((metric) => (
            <div className="metric-card" key={metric.key}>
              <div className="metricTitle">
                <span className="material-symbols-outlined metricIcon">
                  {metric.icon}
                </span>

                <span>{metric.label} media</span>
              </div>

              <div className="metricTeams">
                <p className="teamLabel">
                  <span className="teamDot" style={{ background: color0 }} />
                  Equipo 0
                </p>

                <div className="metricValue">
                  <h2
                    className={
                      team0[metric.key] > team1[metric.key] ? "winner" : ""
                    }
                  >
                    {team0[metric.key].toFixed(metric.decimals)}
                    {metric.unit}
                  </h2>

                  {team0[metric.key] > team1[metric.key] && (
                    <span className="material-symbols-outlined winnerArrow">
                      north
                    </span>
                  )}
                </div>

                <p className="teamLabel">
                  <span className="teamDot" style={{ background: color1 }} />
                  Equipo 1
                </p>

                <div className="metricValue">
                  <h2
                    className={
                      team1[metric.key] > team0[metric.key] ? "winner" : ""
                    }
                  >
                    {team1[metric.key].toFixed(metric.decimals)} {metric.unit}
                  </h2>

                  {team1[metric.key] > team0[metric.key] && (
                    <span className="material-symbols-outlined winnerArrow">
                      north
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
        <section className="panel">
          <h2 className="section-title">
            <span className="material-symbols-outlined">bar_chart</span>
            Comparativa táctica
          </h2>

          <section className="chartsGrid" ref={chartsRef}>
            {metrics.map((metric) => {
              const data = [
                {
                  equipo: "Equipo 0",
                  valor: team0[metric.key],
                },
                {
                  equipo: "Equipo 1",
                  valor: team1[metric.key],
                },
              ];

              return (
                <div className="panel metricChart" key={metric.key}>
                  <h3>{metric.label}</h3>

                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={data}>
                      <XAxis dataKey="equipo" />

                      <YAxis />

                      <Tooltip
                        formatter={(value) => [
                          `${value.toFixed(metric.decimals)}${metric.unit}`,
                          metric.label,
                        ]}
                      />
                      <LabelList
                        position="top"
                        formatter={(v) =>
                          `${v.toFixed(metric.decimals)}${metric.unit}`
                        }
                      />
                      <Bar dataKey="valor">
                        <Cell fill={color0} radius={[10, 10, 0, 0]} />
                        <Cell fill={color1} radius={[10, 10, 0, 0]} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              );
            })}
          </section>
        </section>
        <section className="panel">
          <h2 className="section-title">Resumen comparativo</h2>

          <table className="metricsTable">
            <thead>
              <tr>
                <th>Métrica</th>
                <th>Dominio</th>
                <th>Diferencia</th>
              </tr>
            </thead>

            <tbody>
              {comparisonData.map((item) => (
                <tr key={item.metric}>
                  <td>{item.metric}</td>

                  <td
                    className={
                      item.winner === "Equipo 0"
                        ? "winnerTeam0"
                        : item.winner === "Equipo 1"
                          ? "winnerTeam1"
                          : ""
                    }
                  >
                    {item.winner}
                  </td>

                  <td>{item.difference}</td>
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
            <div className="phaseHeader">
              <span className="material-symbols-outlined">sports_soccer</span>

              <h3>Equipo 0</h3>
            </div>
            <div
              className={`phaseBadge ${getPhaseClass(team0.tipo_fase_predominante)}`}
            >
              <span className="material-symbols-outlined">
                {getPhaseIcon(team0.tipo_fase_predominante)}
              </span>

              <span>{team0.tipo_fase_predominante}</span>
            </div>
          </div>
          <div className="panel">
            <div className="phaseHeader">
              <span className="material-symbols-outlined">sports_soccer</span>

              <h3>Equipo 1</h3>
            </div>
            <div
              className={`phaseBadge ${getPhaseClass(team1.tipo_fase_predominante)}`}
            >
              <span className="material-symbols-outlined">
                {getPhaseIcon(team1.tipo_fase_predominante)}
              </span>

              <span>{team1.tipo_fase_predominante}</span>
            </div>
          </div>
        </section>
        <section className="panel">
          <h2 className="section-title">
            <span className="material-symbols-outlined">psychology</span>
            Resumen automático
          </h2>

          <p className="summaryText">{summary}</p>
        </section>
        <Popup
          open={showInfo}
          title="Descripción de las métricas"
          icon="info"
          type="info"
          size="large"
          buttonText="Cerrar"
          onClose={() => setShowInfo(false)}
        >
          <div className="metricInfo">
            <div className="metricIntro">
              <div>
                <h3>
                  <span className="material-symbols-outlined">analytics</span>
                  Interpretación de métricas
                </h3>

                <p>
                  Estas métricas describen el comportamiento táctico medio de
                  cada equipo durante el vídeo analizado.
                </p>
              </div>
            </div>
            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">width</span>Anchura
                media
              </h4>
              <p>
                Distancia media entre los jugadores más abiertos del equipo.
                Valores elevados indican una mayor ocupación horizontal del
                terreno de juego.
              </p>
            </div>

            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">height</span>
                Profundidad media
              </h4>
              <p>
                Distancia media entre el jugador más adelantado y el más
                retrasado. Mide la ocupación longitudinal del equipo.
              </p>
            </div>

            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">crop_square</span>
                Superficie media
              </h4>
              <p>Área aproximada ocupada por el equipo durante el partido.</p>
            </div>

            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">straighten</span>
                Distancia media
              </h4>
              <p>
                Distancia media de cada jugador respecto al centro del equipo.
                Indica el grado de dispersión de los jugadores.
              </p>
            </div>

            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">compress</span>
                Compacidad media
              </h4>
              <p>
                Relación entre anchura y profundidad del equipo. Valores
                pequeños representan un bloque más compacto.
              </p>
            </div>

            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">flag</span>Fase
                predominante
              </h4>
              <p>
                Estado táctico que el equipo ha mantenido durante la mayor parte
                del vídeo.
              </p>
            </div>
          </div>
        </Popup>
      </div>
    </main>
  );
}
