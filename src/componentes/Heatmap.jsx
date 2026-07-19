import { useEffect, useRef, useState } from "react";
import "../styles/heatmap.css";

export default function Heatmap({ idVideo, filter, setFilter }) {
  const canvasRef = useRef(null);

  const [points, setPoints] = useState([]);
  const [videoSize, setVideoSize] = useState({
    width: 1,
    height: 1,
  });

  // -----------------------------
  // Cargar posiciones
  // -----------------------------
  function drawHeatCell(ctx, x, y, intensity) {
    const radius = 40;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

    const alpha = intensity * 0.8;

    gradient.addColorStop(0, `rgba(255,0,0,${alpha})`);

    gradient.addColorStop(0.35, `rgba(255,165,0,${alpha * 0.8})`);

    gradient.addColorStop(0.65, `rgba(255,255,0,${alpha * 0.5})`);

    gradient.addColorStop(1, "rgba(255,255,0,0)");

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(x, y, radius, 0, Math.PI * 2);

    ctx.fill();
  }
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
        setVideoSize({
          width: data.width,
          height: data.height,
        });
      });
  }, [idVideo, filter]);

  // -----------------------------
  // Dibujar mapa
  // -----------------------------

  useEffect(() => {
    if (!canvasRef.current) return;
    if (points.length === 0) return;

    const canvas = canvasRef.current;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, width, height);

    // -------------------------------------
    // Crear cuadrícula
    // -------------------------------------

    const GRID_X = 80;
    const GRID_Y = 45;

    const grid = Array.from({ length: GRID_Y }, () => Array(GRID_X).fill(0));

    // -------------------------------------
    // Contar apariciones
    // -------------------------------------

    points.forEach((p) => {
      const x = (p.x / videoSize.width) * width;

      const y = (p.y / videoSize.height) * height;

      const gx = Math.min(GRID_X - 1, Math.floor((x / width) * GRID_X));

      const gy = Math.min(GRID_Y - 1, Math.floor((y / height) * GRID_Y));

      grid[gy][gx]++;
    });

    // -------------------------------------
    // Buscar máximo
    // -------------------------------------

    const maxValue = Math.max(...grid.flat());

    if (maxValue === 0) return;

    // -------------------------------------
    // Dibujar heatmap
    // -------------------------------------

    const cellWidth = width / GRID_X;
    const cellHeight = height / GRID_Y;

    ctx.filter = "blur(10px)";

    for (let y = 0; y < GRID_Y; y++) {
      for (let x = 0; x < GRID_X; x++) {
        const value = grid[y][x];

        if (value === 0) continue;

        const intensity = value / maxValue;

        drawHeatCell(
          ctx,
          x * cellWidth + cellWidth / 2,
          y * cellHeight + cellHeight / 2,
          intensity,
        );
      }
    }

    ctx.filter = "none";
  }, [points, videoSize.height, videoSize.width]);
  useEffect(() => {
    if (!canvasRef.current) return;

    const observer = new ResizeObserver(() => {
      setPoints((p) => [...p]);
    });

    observer.observe(canvasRef.current);

    return () => observer.disconnect();
  }, []);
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
        <canvas ref={canvasRef} className="heatmapCanvas" />
      </div>
    </div>
  );
}

// =======================================================
// DIBUJAR PUNTO DE CALOR
// =======================================================
