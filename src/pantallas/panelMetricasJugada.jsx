import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "../styles/panelMetricasVideo.css";
import Popup from "../componentes/Popup.jsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

export default function PanelMetricasJugada() {
  const { idJugada } = useParams();

  const [data, setData] = useState(null);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    fetch(`/api/jugadas/${idJugada}/metricas`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
      });
  }, [idJugada]);

  if (!data) return <h2>Cargando...</h2>;

  const equipos = Object.entries(data.metricas || {}).map(
    ([nombre, valores]) => ({
      nombre,
      ...valores,
    }),
  );
  const equipo0 = equipos[0];
  const equipo1 = equipos[1];
  const metricas = [
    {
      key: "anchura",
      label: "Anchura",
      icon: "width",
      unit: " px",
      decimals: 1,
    },
    {
      key: "profundidad",
      label: "Profundidad",
      icon: "height",
      unit: " px",
      decimals: 1,
    },
    {
      key: "superficie",
      label: "Superficie",
      icon: "crop_square",
      unit: " px²",
      decimals: 1,
    },
    {
      key: "indice_ofensivo",
      label: "Índice ofensivo",
      icon: "swords",
      unit: "",
      decimals: 2,
    },
    {
      key: "indice_defensivo",
      label: "Índice defensivo",
      icon: "shield",
      unit: "",
      decimals: 2,
    },
  ];
  const comparisonData =
    equipos.length === 2
      ? metricas.map((metric) => {
          const v0 = equipo0[metric.key];
          const v1 = equipo1[metric.key];

          return {
            metric: metric.label,

            value0: v0,
            value1: v1,

            winner:
              v0 > v1 ? equipo0.nombre : v1 > v0 ? equipo1.nombre : "Empate",

            difference: Math.abs(v0 - v1),
          };
        })
      : [];
  let summary = "";

  if (equipos.length === 1) {
    summary = `${equipo0.nombre} presenta los siguientes indicadores tácticos en esta jugada.`;
  } else {
    const winsTeam0 = comparisonData.filter(
      (c) => c.winner === equipo0.nombre,
    ).length;

    const winsTeam1 = comparisonData.filter(
      (c) => c.winner === equipo1.nombre,
    ).length;

    if (winsTeam0 > winsTeam1) {
      summary += `${equipo0.nombre} domina la jugada en ${winsTeam0} de ${metricas.length} métricas analizadas. `;
    } else if (winsTeam1 > winsTeam0) {
      summary += `${equipo1.nombre} presenta mejores indicadores tácticos en ${winsTeam1} de ${metricas.length} métricas analizadas. `;
    } else {
      summary +=
        "Ambos equipos presentan una estructura táctica equilibrada en esta jugada. ";
    }

    if (equipo0.indice_ofensivo > equipo1.indice_ofensivo) {
      summary += `${equipo0.nombre} muestra mayor capacidad ofensiva en esta situación.`;
    } else {
      summary += `${equipo1.nombre} muestra mayor capacidad ofensiva en esta situación.`;
    }
  }

  const colorEquipos = {
    team1: "red",
    team2: "blue",
  };

  const chartData = metricas.map((metric) => {
    return {
      metric: metric.label,

      equipo0: equipo0?.[metric.key] ?? 0,

      equipo1: equipo1?.[metric.key] ?? 0,
    };
  });
  return (
    <main className="metrics-layout">
      <div className="metrics-container">
        <section className="metrics-header">
          <div>
            <p className="section-subtitle">Tactical Analytics</p>

            <div className="titleRow">
              <h1>Métricas de jugada</h1>

              <button className="infoBtn" onClick={() => setShowInfo(true)}>
                <span className="material-symbols-outlined">info</span>

                <span>Interpretación de métricas</span>
              </button>
            </div>

            <h3>{data.nombre}</h3>
          </div>
        </section>

        <div className="metricsSummary">
          <div>
            <span className="material-symbols-outlined">analytics</span>

            <p>{metricas.length} métricas</p>
          </div>

          <div>
            <span className="material-symbols-outlined">groups</span>

            <p>{equipos.length} equipos</p>
          </div>
        </div>

        <section className="metrics-grid">
          {metricas.map((metric) => (
            <div className="metric-card" key={metric.key}>
              <div className="metricTitle">
                <span className="material-symbols-outlined metricIcon">
                  {metric.icon}
                </span>

                <span>{metric.label}</span>
              </div>

              <div className="metricTeams">
                {equipos.map((equipo, index) => (
                  <div className="metricValue" key={index}>
                    <p className="teamLabel">
                      <span
                        className="teamDot"
                        style={{
                          background: colorEquipos[equipo.nombre] || "gray",
                        }}
                      />
                      {equipo.nombre}
                    </p>

                    <h2
                      className={
                        equipos.length === 2 &&
                        equipo[metric.key] ===
                          Math.max(equipo0[metric.key], equipo1[metric.key])
                          ? "winner"
                          : ""
                      }
                    >
                      {equipo[metric.key]?.toFixed(2)}

                      {metric.unit}

                      {equipos.length === 2 &&
                        ((equipo.nombre === equipo0.nombre &&
                          equipo0[metric.key] > equipo1[metric.key]) ||
                          (equipo.nombre === equipo1.nombre &&
                            equipo1[metric.key] > equipo0[metric.key]))}
                    </h2>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
        <section className="panel">
          <h2 className="section-title">
            <span className="material-symbols-outlined">bar_chart</span>
            Comparativa táctica
          </h2>

          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <XAxis dataKey="metric" />

              <YAxis />

              <Tooltip />

              <Bar dataKey="equipo0" fill={colorEquipos[equipo0.nombre]} />

              {equipos.length === 2 && (
                <Bar dataKey="equipo1" fill={colorEquipos[equipo1.nombre]} />
              )}
            </BarChart>
          </ResponsiveContainer>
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

                  <td>{item.winner}</td>

                  <td>{item.difference.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
          title="Interpretación de métricas"
          icon="info"
          type="info"
          size="large"
          buttonText="Cerrar"
          onClose={() => setShowInfo(false)}
        >
          <div className="metricInfo">
            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">width</span>
                Anchura
              </h4>

              <p>
                Distancia horizontal entre los jugadores más alejados del
                equipo. Valores altos indican mayor ocupación del ancho del
                campo.
              </p>
            </div>
            <div className="metricInfoItem">
              <h4>
                <span className="material-symbols-outlined">height</span>
                Profundidad
              </h4>

              <p>Distancia entre el jugador más adelantado y más retrasado.</p>
            </div>
            ...
          </div>
        </Popup>
      </div>
    </main>
  );
}
