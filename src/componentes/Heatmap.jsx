import { useEffect, useRef, useState } from "react";
import h337 from "heatmap.js";
import campo from "../imagenes/campo.jpg";
import "../styles/heatmap.css";

export default function Heatmap({ idVideo }) {
  const containerRef = useRef(null);

  const heatmapRef = useRef(null);

  const [players, setPlayers] = useState([]);

  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch(`/api/video/${idVideo}/jugadores`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return;

        setPlayers(data.players);
      });
  }, [idVideo]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (!heatmapRef.current) {
      heatmapRef.current = h337.create({
        container: containerRef.current,

        radius: 25,

        maxOpacity: 0.75,

        minOpacity: 0,

        blur: 0.9,

        gradient: {
          0.2: "#00ff00",
          0.4: "#ffff00",
          0.6: "#ff9900",
          1.0: "#ff0000",
        },
      });
    }

    let url = `/api/video/${idVideo}/heatmap`;

    const params = new URLSearchParams();

    if (filter === "team_0") params.append("equipo", "team_0");

    if (filter === "team_1") params.append("equipo", "team_1");

    if (filter.startsWith("player_"))
      params.append("id_tracking", filter.replace("player_", ""));

    if (params.toString()) url += "?" + params.toString();

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return;

        const width = containerRef.current.clientWidth;

        const height = containerRef.current.clientHeight;

        const xs = data.positions.map((p) => p.x);

        const ys = data.positions.map((p) => p.y);

        const minX = Math.min(...xs);

        const maxX = Math.max(...xs);

        const minY = Math.min(...ys);

        const maxY = Math.max(...ys);

        const margin = 25;

        const heatPoints = data.positions.map((p) => ({
          x: margin + ((p.x - minX) / (maxX - minX)) * (width - margin * 2),

          y: margin + ((p.y - minY) / (maxY - minY)) * (height - margin * 2),

          value: 1,
        }));

        heatmapRef.current.setData({
          max: 10,
          data: heatPoints,
        });
      });
  }, [idVideo, filter]);

  return (
    <div className="heatmapWrapper">
      <select
        className="heatmapSelect"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">Todos los jugadores</option>

        <option value="team_0">Equipo Azul</option>

        <option value="team_1">Equipo Rojo</option>

        {players.map((p) => (
          <option key={p.id_tracking} value={`player_${p.id_tracking}`}>
            Jugador {p.id_tracking} ({p.equipo})
          </option>
        ))}
      </select>

      <div className="fieldContainer">
        <img src={campo} alt="Campo" className="fieldImage" />

        <div ref={containerRef} className="heatmapLayer" />
      </div>
    </div>
  );
}
