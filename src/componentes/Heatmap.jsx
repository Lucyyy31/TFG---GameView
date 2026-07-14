import { useEffect, useRef, useState } from "react";
import campo from "../imagenes/campo.jpg";
import "../styles/heatmap.css";

export default function Heatmap({ idVideo }) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  const [filter, setFilter] = useState("all");
  const [points, setPoints] = useState([]);

  // -----------------------------
  // Cargar posiciones
  // -----------------------------

  useEffect(() => {
    let url = `/api/video/${idVideo}/heatmap`;

    if (filter !== "all") {
      url += `?equipo=${filter}`;
    }

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return;

        setPoints(data.positions);
      });
  }, [idVideo, filter]);

  // -----------------------------
  // Dibujar mapa
  // -----------------------------

  useEffect(() => {
    if (!imageRef.current) return;
    if (!canvasRef.current) return;
    if (points.length === 0) return;

    const img = imageRef.current;

    function draw() {
      const canvas = canvasRef.current;

      const width = img.clientWidth;
      const height = img.clientHeight;

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");

      ctx.clearRect(0, 0, width, height);

      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);

      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);

      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      points.forEach((p) => {
        const x = ((p.x - minX) / (maxX - minX)) * width;
        const y = ((p.y - minY) / (maxY - minY)) * height;

        drawHeatPoint(ctx, x, y);
      });
    }

    if (img.complete) {
      draw();
    } else {
      img.onload = draw;
    }
  }, [points]);

  return (
    <div className="heatmapWrapper">
      <select
        className="heatmapSelect"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">Todos</option>
        <option value="team_0">Equipo Azul</option>
        <option value="team_1">Equipo Rojo</option>
      </select>

      <div className="heatmapField">
        <img ref={imageRef} src={campo} alt="Campo" className="heatmapImage" />

        <canvas ref={canvasRef} className="heatmapCanvas" />
      </div>
    </div>
  );
}

// =======================================================
// DIBUJAR PUNTO DE CALOR
// =======================================================

function drawHeatPoint(ctx, x, y) {
  const radius = 22;

  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

  gradient.addColorStop(0, "rgba(255,0,0,0.18)");
  gradient.addColorStop(0.4, "rgba(255,120,0,0.12)");
  gradient.addColorStop(0.7, "rgba(255,255,0,0.08)");
  gradient.addColorStop(1, "rgba(255,255,0,0)");

  ctx.fillStyle = gradient;

  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}
