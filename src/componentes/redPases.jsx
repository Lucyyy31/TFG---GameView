import { useEffect, useRef, useState } from "react";
import campo from "../imagenes/campo.jpg";
import "../styles/redPases.css";

export default function RedPases({ idVideo }) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const [team, setTeam] = useState("all");

  // -----------------------------
  // Cargar datos
  // -----------------------------

  useEffect(() => {
    let url = `/api/video/${idVideo}/pass-network`;

    if (team !== "all") {
      url += `?equipo=${team}`;
    }

    fetch(url)
      .then(async (r) => {
        const text = await r.text();
        console.log("Respuesta:", text);

        try {
          return JSON.parse(text);
        } catch {
          return null;
        }
      })
      .then((data) => {
        console.log(data);

        if (!data) return;

        if (!data.success) return;

        setNodes(data.nodes);
        setEdges(data.edges);
      });
  }, [idVideo, team]);

  // -----------------------------
  // Dibujar
  // -----------------------------

  useEffect(() => {
    console.log("Dibujando");
    console.log(nodes.length);
    console.log(edges.length);
    if (!imageRef.current) return;

    const img = imageRef.current;

    function draw() {
      const canvas = canvasRef.current;

      if (!canvas) return;

      canvas.width = img.clientWidth;
      canvas.height = img.clientHeight;
      console.log(canvas.width, canvas.height);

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

      // -------------------------
      // Dibujar líneas
      // -------------------------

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

      // -------------------------
      // Dibujar jugadores
      // -------------------------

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
    }

    if (img.complete) draw();
    else img.onload = draw;
  }, [nodes, edges]);

  return (
    <div className="networkWrapper">
      <select
        className="networkSelect"
        value={team}
        onChange={(e) => setTeam(e.target.value)}
      >
        <option value="all">Todos</option>
        <option value="team_0">Equipo Azul</option>
        <option value="team_1">Equipo Rojo</option>
      </select>

      <div className="networkField">
        <img ref={imageRef} src={campo} alt="Campo" className="networkImage" />

        <canvas ref={canvasRef} className="networkCanvas" />
      </div>
    </div>
  );
}
