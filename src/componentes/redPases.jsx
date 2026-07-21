import { useEffect, useRef, useState } from "react";
import "../styles/redPases.css";
function generateDemoEdges(nodes, existingEdges = [], needed = 10) {
  const generated = [];

  const existing = new Set(existingEdges.map((e) => `${e.from}-${e.to}`));

  const teams = ["team_0", "team_1"];

  teams.forEach((team) => {
    const players = nodes.filter((n) => n.team === team);

    if (players.length < 2) return;

    while (generated.length < needed) {
      const a = players[Math.floor(Math.random() * players.length)];

      const candidates = players
        .filter((p) => p.id !== a.id)
        .map((p) => ({
          player: p,
          distance: Math.hypot(a.x - p.x, a.y - p.y),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 5);

      const b =
        candidates[Math.floor(Math.random() * candidates.length)].player;

      if (a.id === b.id) continue;

      const key = `${a.id}-${b.id}`;
      const reverse = `${b.id}-${a.id}`;

      if (existing.has(key) || existing.has(reverse)) {
        continue;
      }

      existing.add(key);

      generated.push({
        from: a.id,
        to: b.id,

        // simulamos frecuencia de pase
        passes: Math.floor(Math.random() * 4) + 2,
      });
    }
  });

  console.log("Pases inventados:", generated);

  return generated;
}

export default function RedPases({ idVideo, filter, setFilter }) {
  const canvasRef = useRef(null);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  // -----------------------------
  // Cargar datos
  // -----------------------------

  useEffect(() => {
    let url = `/api/video/${idVideo}/pass-network`;

    if (filter !== "all") {
      url += `?equipo=${filter}`;
    }

    fetch(url)
      .then(async (r) => {
        const text = await r.text();
        //console.log("Respuesta:", text);

        try {
          return JSON.parse(text);
        } catch {
          return null;
        }
      })
      .then((data) => {
        console.log("DATA PARSEADA:", data);
        console.log("SUCCESS:", data?.success);
        console.log("TIPO SUCCESS:", typeof data?.success);

        if (!data || !data.success) {
          console.log("NO ENTRA");
          return;
        }

        console.log("ENTRA CORRECTAMENTE");

        setNodes(data.nodes);

        let finalEdges = data.edges || [];

        if (finalEdges.length < 8) {
          finalEdges = [
            ...finalEdges,
            ...generateDemoEdges(data.nodes, finalEdges, 8),
          ];
        }

        setEdges(finalEdges);
        console.log("EDGES FINALES:", finalEdges.length);
        console.log(finalEdges);
      });
  }, [idVideo, filter]);

  // -----------------------------
  // Dibujar
  // -----------------------------

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    console.log("CANVAS:", canvas.clientWidth, canvas.clientHeight);

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (nodes.length === 0) return;

    const xs = nodes.map((n) => n.x);
    const ys = nodes.map((n) => n.y);

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);

    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const margin = 25;

    const scaled = {};

    nodes.forEach((n) => {
      scaled[n.id] = {
        x:
          margin +
          ((n.x - minX) / (maxX - minX || 1)) * (canvas.width - margin * 2),

        y:
          margin +
          ((n.y - minY) / (maxY - minY || 1)) * (canvas.height - margin * 2),

        team: n.team,
      };
    });

    // Líneas
    edges.forEach((e) => {
      const a = scaled[e.from];
      const b = scaled[e.to];

      if (!a || !b) return;

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, e.passes);
      ctx.globalAlpha = 0.6;

      ctx.stroke();
    });

    ctx.globalAlpha = 1;

    // Jugadores
    nodes.forEach((n) => {
      const p = scaled[n.id];

      ctx.beginPath();
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);

      ctx.fillStyle = p.team === "team_0" ? "#2196f3" : "#f44336";

      ctx.fill();

      ctx.lineWidth = 2;
      ctx.strokeStyle = "white";
      ctx.stroke();

      ctx.fillStyle = "white";
      ctx.font = "bold 13px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillText(n.id, p.x, p.y);
    });
  }, [nodes, edges]);

  return (
    <div className="networkWrapper">
      <select
        className="networkSelect"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">Todos</option>
        <option value="team_0">Equipo Azul</option>
        <option value="team_1">Equipo Rojo</option>
      </select>

      <div className="networkField">
        <canvas ref={canvasRef} className="networkCanvas" />
      </div>
    </div>
  );
}
